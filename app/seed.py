from datetime import date
from app.database import SessionLocal, engine, Base
from app.models import Aftor, Dgarna, Book, User, BookUser
from app.security import hash_password

Base.metadata.create_all(bind=engine)


def seed_data():
    db = SessionLocal()
    if db.query(User).first():
        print("Данные уже существуют.")
        return

    aftor1 = Aftor(name="Фёдор", last_name="Достоевский")
    aftor2 = Aftor(name="Михаил", last_name="Булгаков")
    db.add_all([aftor1, aftor2])

    genre1 = Dgarna(name="Классика", description="Классическая художественная литература")
    genre2 = Dgarna(name="Роман", description="Крупное повествовательное произведение")
    db.add_all([genre1, genre2])

    book1 = Book(
        name="Преступление и наказание",
        data=date(1866, 1, 1),
        description="Социально-психологический роман о теории Родиона Раскольникова.",
        price=620,
        book_type="Книга",
        rating=4.7,
        aftors=[aftor1],
        dgarnu=[genre1, genre2]
    )
    book2 = Book(
        name="Мастер и Маргарита",
        data=date(1967, 1, 1),
        description="Мистический роман о визите дьявола в Москву 1930-х годов.",
        price=690,
        book_type="Книга",
        rating=4.8,
        aftors=[aftor2],
        dgarnu=[genre1, genre2]
    )
    db.add_all([book1, book2])

    user1 = User(name="Алексей", email="alex@example.com", password_hash=hash_password("pass1234"))
    user2 = User(name="Мария", email="maria@example.com", password_hash=hash_password("qwerty99"))
    db.add_all([user1, user2])
    db.commit()

    record1 = BookUser(id_books=book1.id_books, id_user=user1.id_user, data=date.today(), status="прочитано")
    record2 = BookUser(id_books=book2.id_books, id_user=user2.id_user, data=date.today(), status="читаю")
    db.add_all([record1, record2])
    db.commit()

    print("База библиотеки успешно заполнена тестовыми данными!")


if __name__ == "__main__":
    seed_data()
