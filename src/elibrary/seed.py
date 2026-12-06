"""Add local demonstration data without replacing existing records."""
import argparse
import getpass
import os
from datetime import date

from sqlalchemy import func, select, text
from sqlalchemy.orm import Session

from .database import engine
from .models import Author, Book, Genre, User, UserBook
from .security import find_user, hash_password, valid_password

ADMIN_EMAIL = "demo-admin@example.com"
CATALOG = (
    (
        "Мастер и Маргарита", date(1967, 1, 1), "Михаил", "Булгаков", "Роман",
        "В Москву приезжает загадочный Воланд. Истории Мастера и Маргариты, жителей города и Понтия Пилата сходятся в романе о свободе, ответственности и любви.",
    ),
    (
        "Преступление и наказание", date(1866, 1, 1), "Фёдор", "Достоевский", "Роман",
        "Студент Родион Раскольников решает испытать свою теорию о праве на преступление. Его выбор становится началом нравственного испытания.",
    ),
    (
        "Белая гвардия", date(1925, 1, 1), "Михаил", "Булгаков", "Классика",
        "Семья Турбиных пытается сохранить дом и привычную жизнь в городе, охваченном гражданской войной.",
    ),
)


def fixture_admin(db, password: str):
    existing = find_user(db, ADMIN_EMAIL)
    if existing is not None:
        if existing.role != "admin":
            raise RuntimeError(f"{ADMIN_EMAIL} already exists without the admin role")
        if not valid_password(password, existing.password_hash):
            raise RuntimeError("Укажите пароль существующего демо-администратора")
        return existing
    user = User(name="Демо-администратор", email=ADMIN_EMAIL, role="admin", password_hash=hash_password(password))
    db.add(user)
    db.flush()
    return user


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--with-admin", action="store_true", help=f"Create the local fixture {ADMIN_EMAIL}")
    options = parser.parse_args()
    password = None
    if options.with_admin:
        password = os.getenv("DEMO_ADMIN_PASSWORD") or getpass.getpass("Пароль демо-администратора: ")
        if not 8 <= len(password) <= 128:
            parser.error("Пароль должен содержать от 8 до 128 символов")

    with Session(engine()) as db, db.begin():
        db.execute(text("SELECT pg_advisory_xact_lock(174365902)"))
        books = []
        for title, published_on, first_name, last_name, genre_name, description in CATALOG:
            author = db.scalar(select(Author).filter_by(first_name=first_name, last_name=last_name).order_by(Author.id))
            genre = db.scalar(select(Genre).where(func.lower(Genre.name) == genre_name.lower()))
            book = db.scalar(select(Book).filter_by(title=title, published_on=published_on).order_by(Book.id))
            if book is None:
                book = Book(
                    title=title, published_on=published_on, description=description,
                    authors=[author or Author(first_name=first_name, last_name=last_name)],
                    genres=[genre or Genre(name=genre_name)],
                )
                db.add(book)
            books.append(book)
        if password is not None:
            admin = fixture_admin(db, password)
            if db.get(UserBook, (admin.id, books[0].id)) is None:
                db.add(UserBook(user=admin, book=books[0], status="reading"))
    print(f"Демонстрационный каталог готов ({len(CATALOG)} книг).")


if __name__ == "__main__":
    main()
