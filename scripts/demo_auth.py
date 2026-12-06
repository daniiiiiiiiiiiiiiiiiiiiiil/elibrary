"""Verify JWT login, logout and password changes on a local API using cURL."""
import argparse
import secrets

from demo_api import call


def demo(base: str):
    def request(method, path, status, data=None, token=None, report=None):
        return call(base, method, path, status, data, token, report=report)

    email = f"auth-demo-{secrets.token_hex(5)}@example.com"
    old_password = secrets.token_urlsafe(24)
    new_password = secrets.token_urlsafe(24)
    credentials = {"email": email, "password": old_password}
    profile = request(
        "POST", "/api/auth/register", 201, {"name": "Читатель JWT", **credentials},
        report="создан читатель",
    )
    assert set(profile) == {"id", "name", "email", "role"} and profile["role"] == "reader"
    request("POST", "/api/auth/register", 409, {"name": "Дубликат", **credentials}, report="email уже занят")
    request("POST", "/api/auth/login", 401, credentials | {"password": "invalid-password"}, report="неверный пароль")
    request("GET", "/api/users/me", 401, report="токен отсутствует")
    request("GET", "/api/users/me", 401, token="invalid-token", report="недействительный токен")

    def login(password, report):
        result = request("POST", "/api/auth/login", 200, {"email": email, "password": password}, report=report)
        assert result["token_type"] == "bearer" and result["expires_in"] == 3600
        return result["access_token"]

    first = login(old_password, "первый сеанс")
    second = login(old_password, "второй сеанс")
    assert first != second
    assert request("GET", "/api/users/me", 200, token=first, report="доступен свой профиль") == profile
    request("POST", "/api/books", 403, {"title": "Проверка роли"}, first, report="роль reader не разрешает запись")
    request("POST", "/api/auth/logout", 401, report="выход требует токена")
    request("POST", "/api/auth/logout", 204, token=first, report="отозван первый сеанс")
    request("GET", "/api/users/me", 401, token=first, report="отозванный токен отклонён")
    request("POST", "/api/auth/logout", 401, token=first, report="повторный выход с отозванным токеном")
    assert request("GET", "/api/users/me", 200, token=second, report="второй сеанс остался активен") == profile

    path = "/api/users/me/password"
    change = {"current_password": old_password, "new_password": new_password}
    request("PATCH", path, 401, change, report="смена пароля требует токена")
    request("PATCH", path, 400, change | {"current_password": "invalid-password"}, second,
            report="текущий пароль неверен")
    request("PATCH", path, 400, change | {"new_password": "short"}, second, report="слишком короткий новый пароль")
    request("PATCH", path, 400, change | {"new_password": old_password}, second, report="новый пароль совпал с текущим")

    third = login(old_password, "ещё один сеанс до смены пароля")
    request("PATCH", path, 204, change, second, report="пароль изменён")
    request("GET", "/api/users/me", 401, token=second, report="сеанс смены пароля завершён")
    request("GET", "/api/users/me", 401, token=third, report="другой прежний сеанс тоже завершён")
    request("POST", "/api/auth/login", 401, credentials, report="старый пароль больше не действует")
    fresh = login(new_password, "вход с новым паролем")
    assert request("GET", "/api/users/me", 200, token=fresh, report="новый токен принят") == profile
    print("Сценарий JWT выполнен.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="http://127.0.0.1:8766")
    demo(parser.parse_args().base_url.rstrip("/"))
