import os
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Annotated
from uuid import UUID, uuid4

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerificationError
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import delete, func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from .database import DB
from .errors import problem
from .models import RevokedToken, User

HASHER = PasswordHasher()
EXPIRES_IN = 3600
BEARER = HTTPBearer(auto_error=False)
INVALID_CREDENTIALS = "Неверные учётные данные или токен"


def find_user(db, email: str):
    return db.scalar(select(User).where(func.lower(User.email) == email.lower()))


def hash_password(password: str) -> str:
    return HASHER.hash(password)


def valid_password(password: str, stored_hash: str | None) -> bool:
    if stored_hash is None:
        # Keep a similar work factor for unknown accounts.
        HASHER.hash(password)
        return False
    try:
        return HASHER.verify(stored_hash, password)
    except VerificationError:
        return False


def signing_key() -> str:
    key = os.getenv("JWT_SECRET", "")
    if len(key.encode()) < 32:
        raise RuntimeError("JWT_SECRET must be at least 32 bytes")
    return key


def issue_token(user: User) -> str:
    expires = datetime.now(timezone.utc) + timedelta(seconds=EXPIRES_IN)
    claims = {
        "sub": str(user.id),
        "exp": expires,
        "jti": str(uuid4()),
        "ver": user.token_version,
    }
    return jwt.encode(claims, signing_key(), algorithm="HS256")


@dataclass(frozen=True)
class AuthenticatedSession:
    user: User
    token_id: UUID
    token_version: int
    expires_at: datetime


def current_session(
    db: DB,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(BEARER)],
) -> AuthenticatedSession:
    if credentials is None:
        raise problem(401, INVALID_CREDENTIALS)
    try:
        payload = jwt.decode(
            credentials.credentials, signing_key(), algorithms=["HS256"],
            options={"require": ["sub", "exp", "jti", "ver"]},
        )
        user_id = int(payload["sub"])
        token_id = UUID(payload["jti"])
        version = payload["ver"]
        expires_at = datetime.fromtimestamp(payload["exp"], timezone.utc)
        if not 0 < user_id < 2**63 or type(version) is not int or version < 0:
            raise ValueError("Invalid user ID or token version")
    except (jwt.InvalidTokenError, ValueError, TypeError, OverflowError, OSError) as exc:
        raise problem(401, INVALID_CREDENTIALS) from exc
    user = db.get(User, user_id)
    if user is None or user.token_version != version or db.get(RevokedToken, token_id) is not None:
        raise problem(401, INVALID_CREDENTIALS)
    return AuthenticatedSession(user, token_id, version, expires_at)


ActiveSession = Annotated[AuthenticatedSession, Depends(current_session)]


def current_user(session: ActiveSession) -> User:
    return session.user


def revoke_session(db: Session, session: AuthenticatedSession):
    db.execute(delete(RevokedToken).where(RevokedToken.expires_at <= func.now()))
    db.execute(
        insert(RevokedToken).values(jti=session.token_id, expires_at=session.expires_at)
        .on_conflict_do_nothing(index_elements=[RevokedToken.jti])
    )


Reader = Annotated[User, Depends(current_user)]


def admin_required(user: Reader):
    if user.role != "admin":
        raise problem(403, "Требуется роль администратора")


Admin = Depends(admin_required)
