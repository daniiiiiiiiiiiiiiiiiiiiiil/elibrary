"""Check the running API using disposable records and print sanitized evidence."""
import argparse
import json
import os
import secrets
from urllib.error import HTTPError
from urllib.request import ProxyHandler, Request, build_opener

HTTP = build_opener(ProxyHandler({}))


def call(base, method, path, expected, data=None, token=None, *, report=None):
    raw = json.dumps(data).encode() if data is not None else None
    headers = {"Content-Type": "application/json"} if raw is not None else {}
    if token is not None:
        headers["Authorization"] = f"Bearer {token}"
    request = Request(f"{base}{path}", data=raw, headers=headers, method=method)
    try:
        response = HTTP.open(request, timeout=10)
    except HTTPError as exc:
        response = exc
    with response:
        payload = response.read()
        if response.status != expected:
            raise RuntimeError(f"{method} {path}: expected {expected}, got {response.status}")
    result = json.loads(payload) if payload else None
    if report:
        print(f"{method} {path.split('?')[0]:32} {expected}  {report}")
    return result


def demo(base, admin_password):
    def request(method, path, expected, data=None, token=None, report=None):
        return call(base, method, path, expected, data, token, report=report)

    unique = secrets.token_hex(5)
    reader = {"email": f"demo-{unique}@example.com", "password": secrets.token_urlsafe(24)}
    other = {"email": f"demo-other-{unique}@example.com", "password": secrets.token_urlsafe(24)}
    assert request("GET", "/health", 200) == {"status": "ok"}
    request("GET", "/api/users/me", 401, report="токен обязателен")
    profile = request("POST", "/api/auth/register", 201, {"name": "Читатель API", **reader}, report="создан читатель")
    assert set(profile) == {"id", "name", "email", "role"} and profile["role"] == "reader"
    request("POST", "/api/auth/register", 409, {"name": "Дубликат", **reader}, report="email уникален")
    request("POST", "/api/auth/login", 401, reader | {"password": "invalid-password"})
    reader_token = request("POST", "/api/auth/login", 200, reader, report="выдан Bearer-токен")["access_token"]
    assert request("GET", "/api/users/me", 200, token=reader_token) == profile
    request("POST", "/api/auth/register", 201, {"name": "Другой читатель", **other})
    other_token = request("POST", "/api/auth/login", 200, other)["access_token"]

    request("POST", "/api/books", 403, {"title": "Проверка роли"}, reader_token, report="читателю запрещена запись каталога")
    admin = request("POST", "/api/auth/login", 200, {"email": "demo-admin@example.com", "password": admin_password})["access_token"]
    author = request("POST", "/api/authors", 201, {"first_name": "Автор", "last_name": unique}, admin)["id"]
    genre = request("POST", "/api/genres", 201, {"name": f"Жанр {unique}"}, admin)["id"]
    book = None
    try:
        assert request("PATCH", f"/api/authors/{author}", 200, {"first_name": "Исследователь"}, admin)["first_name"] == "Исследователь"
        assert request("GET", f"/api/authors/{author}", 200)["last_name"] == unique
        assert request("PATCH", f"/api/genres/{genre}", 200, {"description": "Для проверки"}, admin)["description"] == "Для проверки"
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
    finally:
        if book is not None:
            request("DELETE", f"/api/books/{book}", 204, token=admin)
        request("DELETE", f"/api/authors/{author}", 204, token=admin)
        request("DELETE", f"/api/genres/{genre}", 204, token=admin)
    print("Сценарий API выполнен.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="http://127.0.0.1:8766")
    args = parser.parse_args()
    password = os.getenv("DEMO_ADMIN_PASSWORD")
    if not password:
        parser.error("Set DEMO_ADMIN_PASSWORD to the local demonstration administrator password")
    demo(args.base_url.rstrip("/"), password)
