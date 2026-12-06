"""Check the running API with cURL using disposable records."""
import argparse
import json
import os
import secrets
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

ERROR_CODES = {
    400: "validation_error",
    401: "unauthorized",
    403: "forbidden",
    404: "not_found",
    409: "conflict",
}


def call(base, method, path, expected, data=None, token=None, *, report=None):
    raw = json.dumps(data).encode() if data is not None else None
    command = [
        "curl", "--disable", "--silent", "--show-error", "--noproxy", "*",
        "--max-time", "10", "--request", method, "--write-out", "\n%{http_code}",
    ]
    if raw is not None:
        command += ["--header", "Content-Type: application/json", "--data-binary", "@-"]
    with TemporaryDirectory(prefix="elibrary-curl-") as directory:
        if token is not None:
            # Keep credentials out of curl's command line and of the evidence log.
            header = Path(directory) / "headers"
            header.write_text(f"Authorization: Bearer {token}\n")
            command += ["--header", f"@{header}"]
        response = subprocess.run(
            [*command, f"{base}{path}"], input=raw, stdout=subprocess.PIPE, check=True,
        ).stdout
    payload, _, status = response.rpartition(b"\n")
    actual = int(status)
    if actual != expected:
        raise RuntimeError(f"{method} {path}: expected {expected}, got {actual}")
    result = json.loads(payload) if payload else None
    if expected in ERROR_CODES and (not isinstance(result, dict) or result.get("code") != ERROR_CODES[expected]):
        raise RuntimeError(f"{method} {path}: unexpected error format")
    if expected == 204 and result is not None:
        raise RuntimeError(f"{method} {path}: expected an empty response")
    suffix = f"  {report}" if report else ""
    print(f"{method:6} {path.split('?')[0]:32} {actual}{suffix}")
    return result


def demo(base, admin_password):
    def request(method, path, expected, data=None, token=None, report=None):
        return call(base, method, path, expected, data, token, report=report)

    unique = secrets.token_hex(5)
    reader = {"email": f"demo-{unique}@example.com", "password": secrets.token_urlsafe(24)}
    other = {"email": f"demo-other-{unique}@example.com", "password": secrets.token_urlsafe(24)}
    assert request("GET", "/health", 200) == {"status": "ok"}
    request("GET", "/api/users/me", 401, report="токен обязателен")
    request("GET", "/api/users/me", 401, token="invalid-token", report="недействительный токен отклонён")
    profile = request("POST", "/api/auth/register", 201, {"name": "Читатель API", **reader}, report="создан читатель")
    assert set(profile) == {"id", "name", "email", "role"} and profile["role"] == "reader"
    request("POST", "/api/auth/register", 409, {"name": "Дубликат", **reader}, report="email уникален")
    request("POST", "/api/auth/login", 401, reader | {"password": "invalid-password"}, report="неверный пароль отклонён")
    reader_token = request("POST", "/api/auth/login", 200, reader, report="выдан Bearer-токен")["access_token"]
    assert request("GET", "/api/users/me", 200, token=reader_token, report="профиль доступен владельцу") == profile
    request("POST", "/api/auth/register", 201, {"name": "Другой читатель", **other})
    other_token = request("POST", "/api/auth/login", 200, other)["access_token"]

    request("POST", "/api/books", 403, {"title": "Проверка роли"}, reader_token, report="читателю запрещена запись каталога")
    admin = request("POST", "/api/auth/login", 200, {"email": "demo-admin@example.com", "password": admin_password})["access_token"]
    author = genre = book = None
    try:
        author = request("POST", "/api/authors", 201, {"first_name": "Автор", "last_name": unique}, admin)["id"]
        genre = request("POST", "/api/genres", 201, {"name": f"Жанр {unique}"}, admin)["id"]
        assert request("PATCH", f"/api/authors/{author}", 200, {"first_name": "Исследователь"}, admin)["first_name"] == "Исследователь"
        assert request("GET", f"/api/authors/{author}", 200)["last_name"] == unique
        assert request("PATCH", f"/api/genres/{genre}", 200, {"description": "Для проверки"}, admin)["description"] == "Для проверки"
        assert request("GET", f"/api/genres/{genre}", 200, report="прочитан отдельный жанр")["name"] == f"Жанр {unique}"
        assert any(row["id"] == author for row in request("GET", "/api/authors", 200))
        assert any(row["id"] == genre for row in request("GET", "/api/genres", 200))
        book = request("POST", "/api/books", 201, {
            "title": f"Проверка API {unique}", "author_ids": [author], "genre_ids": [genre],
        }, admin, report="книга связана с автором и жанром")["id"]
        assert request("GET", f"/api/books/{book}", 200)["author_ids"] == [author]
        page = request("GET", f"/api/books?search={unique}&genre_id={genre}&author_id={author}&limit=1", 200,
                       report="поиск и два фильтра нашли одну книгу")
        assert page["total"] == 1 and page["items"][0]["id"] == book
        request("PATCH", f"/api/books/{book}", 400, {"title": None}, admin)
        assert request("PATCH", f"/api/books/{book}", 200, {"description": "Обновлённое описание"}, admin)["description"]

        entry = request("POST", "/api/users/me/books", 201, {"book_id": book}, reader_token, report="книга добавлена со статусом planned")
        assert entry["status"] == "planned" and entry["rating"] is None
        assert request("GET", f"/api/users/me/books/{book}", 200, token=reader_token, report="прочитана своя запись") == entry
        request("GET", f"/api/users/me/books/{book}", 404, token=other_token, report="чужая запись не раскрывается")
        request("POST", "/api/users/me/books", 409, {"book_id": book}, reader_token, report="повторное добавление отклонено")
        request("PATCH", f"/api/users/me/books/{book}", 404, {"status": "finished"}, other_token,
                report="чужая запись недоступна")
        request("PATCH", f"/api/users/me/books/{book}", 400, {"rating": 6}, reader_token)
        entry = request("PATCH", f"/api/users/me/books/{book}", 200, {"status": "finished", "rating": 5}, reader_token,
                        report="обновлены статус finished и оценка 5")
        assert entry["status"] == "finished" and entry["rating"] == 5
        assert request("GET", "/api/users/me/books?status=finished", 200, token=reader_token) == [entry]
        request("DELETE", f"/api/users/me/books/{book}", 204, token=reader_token, report="запись удалена из коллекции")
        assert request("GET", "/api/users/me/books", 200, token=reader_token) == []
        request("GET", f"/api/users/me/books/{book}", 404, token=reader_token, report="запись больше недоступна")
    finally:
        if book is not None:
            request("DELETE", f"/api/books/{book}", 204, token=admin)
        if author is not None:
            request("DELETE", f"/api/authors/{author}", 204, token=admin)
        if genre is not None:
            request("DELETE", f"/api/genres/{genre}", 204, token=admin)
    request("GET", f"/api/books/{book}", 404)
    request("GET", f"/api/authors/{author}", 404)
    request("GET", f"/api/genres/{genre}", 404)
    print("Сценарий API выполнен.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="http://127.0.0.1:8766")
    args = parser.parse_args()
    password = os.getenv("DEMO_ADMIN_PASSWORD")
    if not password:
        parser.error("Set DEMO_ADMIN_PASSWORD to the local demonstration administrator password")
    demo(args.base_url.rstrip("/"), password)
