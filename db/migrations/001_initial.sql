BEGIN;

CREATE TABLE books (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 255),
    published_on date,
    description text
);

CREATE TABLE authors (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name text NOT NULL CHECK (char_length(btrim(first_name)) BETWEEN 1 AND 100),
    last_name text NOT NULL CHECK (char_length(btrim(last_name)) BETWEEN 1 AND 100)
);

CREATE TABLE genres (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
    description text
);
CREATE UNIQUE INDEX genres_name_unique ON genres (lower(name));

CREATE TABLE users (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
    email text NOT NULL CHECK (char_length(email) BETWEEN 1 AND 254 AND email = btrim(email)),
    password_hash text NOT NULL,
    role text NOT NULL DEFAULT 'reader' CHECK (role IN ('reader', 'admin'))
);
CREATE UNIQUE INDEX users_email_unique ON users (lower(email));

CREATE TABLE book_authors (
    book_id bigint REFERENCES books (id) ON DELETE CASCADE,
    author_id bigint REFERENCES authors (id) ON DELETE CASCADE,
    PRIMARY KEY (book_id, author_id)
);
CREATE INDEX book_authors_author_idx ON book_authors (author_id, book_id);

CREATE TABLE book_genres (
    book_id bigint REFERENCES books (id) ON DELETE CASCADE,
    genre_id bigint REFERENCES genres (id) ON DELETE CASCADE,
    PRIMARY KEY (book_id, genre_id)
);
CREATE INDEX book_genres_genre_idx ON book_genres (genre_id, book_id);

CREATE TABLE user_books (
    user_id bigint REFERENCES users (id) ON DELETE CASCADE,
    book_id bigint REFERENCES books (id) ON DELETE CASCADE,
    added_at timestamptz NOT NULL DEFAULT now(),
    status text NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'reading', 'finished')),
    rating smallint CHECK (rating BETWEEN 1 AND 5),
    PRIMARY KEY (user_id, book_id)
);
CREATE INDEX user_books_book_idx ON user_books (book_id);

COMMIT;
