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
DEMO_ACCOUNTS = (
    ("demo-reader@example.com", "Демо-читатель", "reader", "DEMO_READER_PASSWORD"),
    ("demo-librarian@example.com", "Демо-администратор", "admin", "DEMO_LIBRARIAN_PASSWORD"),
)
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


def fixture_user(db, email: str, name: str, role: str, password: str):
    existing = find_user(db, email)
    if existing is not None:
        if existing.role != role:
            raise RuntimeError(f"У аккаунта {email} уже задана другая роль")
        if not valid_password(password, existing.password_hash):
            raise RuntimeError(f"Укажите действующий пароль для {email}")
        return existing
    user = User(name=name, email=email, role=role, password_hash=hash_password(password))
    db.add(user)
    db.flush()
    return user


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--with-admin", action="store_true", help=f"Create the API test fixture {ADMIN_EMAIL}")
    parser.add_argument("--with-demo-accounts", action="store_true", help="Create a demo reader and administrator")
    options = parser.parse_args()
    specs = []
    if options.with_admin:
        specs.append((ADMIN_EMAIL, "Демо-администратор", "admin", "DEMO_ADMIN_PASSWORD"))
    if options.with_demo_accounts:
        specs.extend(DEMO_ACCOUNTS)

    accounts = []
    for email, name, role, variable in specs:
        password = os.getenv(variable) or getpass.getpass(f"Пароль для {email}: ")
        if not 8 <= len(password) <= 128:
            parser.error(f"Пароль для {email} должен содержать от 8 до 128 символов")
        accounts.append((email, name, role, password))
    if len({password for _, _, _, password in accounts}) != len(accounts):
        parser.error("Задайте разные пароли для демо-аккаунтов")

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
        for email, name, role, password in accounts:
            user = fixture_user(db, email, name, role, password)
            if db.get(UserBook, (user.id, books[0].id)) is None:
                db.add(UserBook(user=user, book=books[0], status="reading"))
    print(f"Демонстрационный каталог готов ({len(CATALOG)} книг).")
    for email, _, role, _ in accounts:
        print(f"Доступна учётная запись {email} ({role}).")


if __name__ == "__main__":
    main()
