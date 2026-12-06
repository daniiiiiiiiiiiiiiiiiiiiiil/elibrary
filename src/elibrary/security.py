import os
from datetime import datetime, timedelta, timezone
from typing import Annotated

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerificationError
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import func, select

from .database import DB
from .errors import problem
from .models import User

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


def issue_token(user_id: int) -> str:
    expires = datetime.now(timezone.utc) + timedelta(seconds=EXPIRES_IN)
    return jwt.encode({"sub": str(user_id), "exp": expires}, signing_key(), algorithm="HS256")


def current_user(
    db: DB,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(BEARER)],
) -> User:
    if credentials is None:
        raise problem(401, INVALID_CREDENTIALS)
    try:
        payload = jwt.decode(
            credentials.credentials, signing_key(), algorithms=["HS256"],
            options={"require": ["sub", "exp"]},
        )
        user_id = int(payload["sub"])
        if not 0 < user_id < 2**63:
            raise ValueError("Invalid user ID")
    except (jwt.InvalidTokenError, ValueError) as exc:
        raise problem(401, INVALID_CREDENTIALS) from exc
    user = db.get(User, user_id)
    if user is None:
        raise problem(401, INVALID_CREDENTIALS)
    return user


Reader = Annotated[User, Depends(current_user)]


def admin_required(user: Reader):
    if user.role != "admin":
        raise problem(403, "Требуется роль администратора")


Admin = Depends(admin_required)
