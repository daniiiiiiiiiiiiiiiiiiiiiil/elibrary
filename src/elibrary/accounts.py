from fastapi import APIRouter, Response
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from . import schemas as s
from .catalog import BOOK_DETAILS, book_result, require
from .database import DB
from .errors import problem, save
from .models import Book, User, UserBook
from .security import (
    EXPIRES_IN, INVALID_CREDENTIALS, ActiveSession, Reader, find_user,
    hash_password, issue_token, revoke_session, valid_password,
)

router = APIRouter(prefix="/api")


@router.post("/auth/register", status_code=201)
def register(data: s.Register, db: DB) -> s.UserResult:
    user = User(name=data.name, email=data.email.lower(), password_hash=hash_password(data.password))
    db.add(user)
    save(db)
    return s.UserResult.model_validate(user)


@router.post("/auth/login")
def login(data: s.Login, db: DB, response: Response) -> s.Token:
    user = find_user(db, data.email)
    if not valid_password(data.password, user.password_hash if user else None):
        raise problem(401, INVALID_CREDENTIALS)
    response.headers["Cache-Control"] = "no-store"
    return s.Token(access_token=issue_token(user), expires_in=EXPIRES_IN)


@router.post("/auth/logout", status_code=204)
def logout(db: DB, session: ActiveSession):
    revoke_session(db, session)
    save(db)
    return Response(status_code=204)


@router.patch("/users/me/password", status_code=204)
def change_password(data: s.PasswordChange, db: DB, session: ActiveSession):
    # Re-read after acquiring the lock so concurrent changes cannot reuse an old version.
    user = db.get(User, session.user.id, populate_existing=True, with_for_update=True)
    if user is None or user.token_version != session.token_version:
        raise problem(401, INVALID_CREDENTIALS)
    if not valid_password(data.current_password, user.password_hash):
        raise problem(400, "Текущий пароль неверен")
    if data.current_password == data.new_password:
        raise problem(400, "Новый пароль должен отличаться от текущего")
    user.password_hash = hash_password(data.new_password)
    user.token_version += 1
    save(db)
    return Response(status_code=204)


@router.get("/users/me")
def profile(user: Reader) -> s.UserResult:
    return s.UserResult.model_validate(user)


def collection_result(entry: UserBook) -> s.CollectionResult:
    return s.CollectionResult(
        book=book_result(entry.book), added_at=entry.added_at, status=entry.status, rating=entry.rating,
    )


@router.get("/users/me/books")
def collection(db: DB, user: Reader, status: s.ReadingStatus | None = None) -> list[s.CollectionResult]:
    query = select(UserBook).where(UserBook.user_id == user.id).options(
        selectinload(UserBook.book).options(*BOOK_DETAILS),
    ).order_by(UserBook.book_id)
    if status is not None:
        query = query.where(UserBook.status == status)
    return [collection_result(entry) for entry in db.scalars(query)]


@router.post("/users/me/books", status_code=201)
def add_book(data: s.CollectionCreate, db: DB, user: Reader) -> s.CollectionResult:
    book = require(db, Book, data.book_id)
    entry = UserBook(user_id=user.id, book=book, status=data.status, rating=data.rating)
    db.add(entry)
    save(db)
    return collection_result(entry)


@router.get("/users/me/books/{book_id}")
def get_entry(book_id: s.Id, db: DB, user: Reader) -> s.CollectionResult:
    return collection_result(require(db, UserBook, (user.id, book_id)))


@router.patch("/users/me/books/{book_id}")
def patch_entry(book_id: s.Id, data: s.CollectionPatch, db: DB, user: Reader) -> s.CollectionResult:
    entry = require(db, UserBook, (user.id, book_id), lock=True)
    for name, value in data.model_dump(exclude_unset=True).items():
        setattr(entry, name, value)
    save(db)
    return collection_result(entry)


@router.delete("/users/me/books/{book_id}", status_code=204)
def delete_entry(book_id: s.Id, db: DB, user: Reader):
    db.delete(require(db, UserBook, (user.id, book_id), lock=True))
    save(db)
    return Response(status_code=204)
