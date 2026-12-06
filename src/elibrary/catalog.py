from typing import Annotated

from fastapi import APIRouter, Query, Response
from sqlalchemy import func, select
from sqlalchemy.orm import selectinload

from . import schemas as s
from .database import DB
from .errors import problem, save
from .models import Author, Book, Genre
from .security import Admin

router = APIRouter(prefix="/api")
BOOK_DETAILS = (selectinload(Book.authors), selectinload(Book.genres))


def book_result(book: Book) -> s.BookResult:
    return s.BookResult(
        id=book.id, title=book.title, published_on=book.published_on,
        description=book.description, author_ids=sorted(author.id for author in book.authors),
        genre_ids=sorted(genre.id for genre in book.genres),
    )


def require(db, model, item_id, *, lock=False):
    item = db.get(model, item_id, with_for_update=lock)
    if item is None:
        raise problem(404, "Ресурс не найден")
    return item


def relations(db, model, ids):
    if len(set(ids)) != len(ids):
        raise problem(400, "Идентификаторы связей должны быть уникальными")
    if not ids:
        return []
    items = list(db.scalars(select(model).where(model.id.in_(ids))))
    if len(items) != len(ids):
        raise problem(400, "Неизвестный автор или жанр")
    return items


def update_book(db, book: Book, changes: dict):
    if "author_ids" in changes:
        book.authors = relations(db, Author, changes.pop("author_ids"))
    if "genre_ids" in changes:
        book.genres = relations(db, Genre, changes.pop("genre_ids"))
    for name, value in changes.items():
        setattr(book, name, value)


@router.get("/books")
def books(
    db: DB,
    search: Annotated[s.Title | None, Query()] = None,
    genre_id: s.Id | None = None,
    author_id: s.Id | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0, le=2**63 - 1)] = 0,
) -> s.BookPage:
    filters = []
    if search is not None:
        filters.append(Book.title.icontains(search, autoescape=True))
    if genre_id is not None:
        filters.append(Book.genres.any(Genre.id == genre_id))
    if author_id is not None:
        filters.append(Book.authors.any(Author.id == author_id))
    total = db.scalar(select(func.count()).select_from(Book).where(*filters))
    page = select(Book).where(*filters).options(*BOOK_DETAILS).order_by(Book.id).offset(offset).limit(limit)
    return s.BookPage(items=[book_result(book) for book in db.scalars(page)], total=total, limit=limit, offset=offset)


@router.get("/books/{id}")
def get_book(id: s.Id, db: DB) -> s.BookResult:
    return book_result(require(db, Book, id))


@router.post("/books", status_code=201, dependencies=[Admin])
def create_book(data: s.BookCreate, db: DB) -> s.BookResult:
    book = Book()
    update_book(db, book, data.model_dump())
    db.add(book)
    save(db)
    return book_result(book)


@router.patch("/books/{id}", dependencies=[Admin])
def patch_book(id: s.Id, data: s.BookPatch, db: DB) -> s.BookResult:
    book = require(db, Book, id, lock=True)
    update_book(db, book, data.model_dump(exclude_unset=True))
    save(db)
    return book_result(book)


@router.delete("/books/{id}", status_code=204, dependencies=[Admin])
def delete_book(id: s.Id, db: DB):
    db.delete(require(db, Book, id, lock=True))
    save(db)
    return Response(status_code=204)


@router.get("/authors")
def authors(db: DB) -> list[s.AuthorResult]:
    return [s.AuthorResult.model_validate(author) for author in db.scalars(select(Author).order_by(Author.id))]


@router.get("/authors/{id}")
def get_author(id: s.Id, db: DB) -> s.AuthorResult:
    return s.AuthorResult.model_validate(require(db, Author, id))


@router.post("/authors", status_code=201, dependencies=[Admin])
def create_author(data: s.AuthorCreate, db: DB) -> s.AuthorResult:
    author = Author(**data.model_dump())
    db.add(author)
    save(db)
    return s.AuthorResult.model_validate(author)


@router.patch("/authors/{id}", dependencies=[Admin])
def patch_author(id: s.Id, data: s.AuthorPatch, db: DB) -> s.AuthorResult:
    author = require(db, Author, id, lock=True)
    for name, value in data.model_dump(exclude_unset=True).items():
        setattr(author, name, value)
    save(db)
    return s.AuthorResult.model_validate(author)


@router.delete("/authors/{id}", status_code=204, dependencies=[Admin])
def delete_author(id: s.Id, db: DB):
    db.delete(require(db, Author, id, lock=True))
    save(db)
    return Response(status_code=204)


@router.get("/genres")
def genres(db: DB) -> list[s.GenreResult]:
    return [s.GenreResult.model_validate(genre) for genre in db.scalars(select(Genre).order_by(Genre.id))]


@router.get("/genres/{id}")
def get_genre(id: s.Id, db: DB) -> s.GenreResult:
    return s.GenreResult.model_validate(require(db, Genre, id))


@router.post("/genres", status_code=201, dependencies=[Admin])
def create_genre(data: s.GenreCreate, db: DB) -> s.GenreResult:
    genre = Genre(**data.model_dump())
    db.add(genre)
    save(db)
    return s.GenreResult.model_validate(genre)


@router.patch("/genres/{id}", dependencies=[Admin])
def patch_genre(id: s.Id, data: s.GenrePatch, db: DB) -> s.GenreResult:
    genre = require(db, Genre, id, lock=True)
    for name, value in data.model_dump(exclude_unset=True).items():
        setattr(genre, name, value)
    save(db)
    return s.GenreResult.model_validate(genre)


@router.delete("/genres/{id}", status_code=204, dependencies=[Admin])
def delete_genre(id: s.Id, db: DB):
    db.delete(require(db, Genre, id, lock=True))
    save(db)
    return Response(status_code=204)
