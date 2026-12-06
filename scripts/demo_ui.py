"""Exercise the server-rendered UI in Chromium against a seeded demonstration database."""
import argparse
from pathlib import Path
from secrets import token_hex, token_urlsafe

from playwright.sync_api import expect, sync_playwright


def demo(base: str, chromium: str | None, screenshots: Path | None):
    email = f"ui-demo-{token_hex(5)}@example.com"
    old_password = token_urlsafe(24)
    new_password = token_urlsafe(24)

    if screenshots:
        screenshots.mkdir(parents=True, exist_ok=True)

    def capture(page, name):
        if screenshots:
            page.screenshot(path=screenshots / f"{name}.png", full_page=True, animations="disabled")

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=chromium)
        context = browser.new_context(base_url=base, viewport={"width": 1440, "height": 1024})
        page = context.new_page()
        browser_errors = []
        page.on("pageerror", lambda error: browser_errors.append(str(error)))
        page.goto("/")
        expect(page.get_by_role("heading", name="Каталог книг")).to_be_visible()
        expect(page.locator(".book-card")).to_have_count(3)
        expect(page.get_by_role("link", name="Моя коллекция")).to_have_count(0)
        expect(page.get_by_role("heading", name="Мастер и Маргарита")).to_be_visible()
        capture(page, "catalog")

        page.get_by_label("Автор", exact=True).select_option(label="Михаил Булгаков")
        page.get_by_label("Жанр", exact=True).select_option(label="Роман")
        page.get_by_role("button", name="Найти").click()
        expect(page.locator(".book-card")).to_have_count(1)
        expect(page.get_by_role("heading", name="Мастер и Маргарита")).to_be_visible()
        capture(page, "filters")

        page.get_by_label("Название", exact=True).fill("Несуществующая книга")
        page.get_by_role("button", name="Найти").click()
        expect(page.get_by_role("heading", name="Книги не найдены")).to_be_visible()
        page.get_by_role("link", name="Сбросить фильтры").click()
        page.get_by_role("link", name="Мастер и Маргарита").click()
        expect(page.get_by_role("link", name="Войти и добавить в коллекцию")).to_be_visible()
        book_path = page.url.removeprefix(base)
        capture(page, "book")
        page.get_by_role("link", name="Войти и добавить в коллекцию").click()
        expect(page.get_by_role("heading", name="Вход в Читальню")).to_be_visible()
        capture(page, "login")

        page.get_by_role("link", name="Зарегистрироваться", exact=True).click()
        expect(page.get_by_role("heading", name="Создать аккаунт")).to_be_visible()
        capture(page, "registration")
        page.get_by_label("Имя", exact=True).fill("Читатель Демо")
        page.get_by_label("Электронная почта").fill(email)
        page.get_by_label("Пароль", exact=True).fill(old_password)
        page.get_by_role("button", name="Зарегистрироваться").click()
        expect(page.get_by_role("status")).to_contain_text("Аккаунт создан")

        page.goto(f"/login?next={book_path}")
        page.get_by_label("Электронная почта").fill(email)
        page.get_by_label("Пароль", exact=True).fill("incorrect-password")
        page.get_by_role("button", name="Войти").click()
        expect(page.get_by_role("alert")).to_contain_text("Неверные учётные данные")
        page.get_by_label("Пароль", exact=True).fill(old_password)
        page.get_by_role("button", name="Войти").click()
        expect(page).to_have_url(base + book_path)
        expect(page.get_by_role("link", name="Моя коллекция")).to_be_visible()
        session = next(cookie for cookie in context.cookies() if cookie["name"] == "elibrary_session")
        assert session["httpOnly"] and session["sameSite"] == "Lax"
        assert session["value"] not in page.content() and session["value"] not in page.evaluate("JSON.stringify(localStorage)")

        book_id = book_path.rsplit("/", 1)[-1]
        bad_csrf = context.request.post(f"/collection/add/{book_id}", form={"csrf": "invalid"})
        assert bad_csrf.status == 403
        page.get_by_role("button", name="Добавить в коллекцию").click()
        expect(page.get_by_role("status")).to_contain_text("Книга добавлена")
        expect(page.get_by_role("heading", name="Мастер и Маргарита")).to_be_visible()
        page.get_by_label("Статус", exact=True).select_option("finished")
        page.get_by_label("Оценка", exact=True).select_option("5")
        page.get_by_role("button", name="Сохранить").click()
        expect(page.get_by_role("status")).to_contain_text("Статус и оценка сохранены")
        expect(page.get_by_label("Оценка", exact=True)).to_have_value("5")
        expect(page.locator(".status-chip")).to_have_text("Прочитано")
        page.get_by_role("link", name="Прочитано", exact=True).click()
        expect(page.get_by_role("heading", name="Мастер и Маргарита")).to_be_visible()
        capture(page, "collection")
        page.get_by_role("link", name="Читаю", exact=True).click()
        expect(page.get_by_role("heading", name="Нет книг с этим статусом")).to_be_visible()
        page.get_by_role("link", name="Все книги", exact=True).click()
        page.get_by_role("button", name="Удалить из коллекции").click()
        expect(page.get_by_role("heading", name="Коллекция пока пуста")).to_be_visible()

        page.get_by_role("link", name="Аккаунт").click()
        expect(page.get_by_role("heading", name="Профиль")).to_be_visible()
        page.get_by_label("Текущий пароль").fill(old_password)
        page.get_by_label("Новый пароль").fill(new_password)
        page.get_by_role("button", name="Изменить пароль").click()
        expect(page.get_by_role("status")).to_contain_text("Пароль изменён")
        assert not any(cookie["name"] == "elibrary_session" for cookie in context.cookies())
        assert context.request.get("/api/users/me", headers={"Authorization": f"Bearer {session['value']}"}).status == 401
        page.get_by_label("Электронная почта").fill(email)
        page.get_by_label("Пароль", exact=True).fill(new_password)
        page.get_by_role("button", name="Войти").click()
        session = next(cookie for cookie in context.cookies() if cookie["name"] == "elibrary_session")
        page.get_by_role("button", name="Выйти").click()
        expect(page.get_by_role("link", name="Войти", exact=True)).to_be_visible()
        assert context.request.get("/api/users/me", headers={"Authorization": f"Bearer {session['value']}"}).status == 401
        page.goto("/collection")
        expect(page.get_by_role("heading", name="Вход в Читальню")).to_be_visible()

        mobile = browser.new_context(base_url=base, viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mobile_page = mobile.new_page()
        mobile_page.goto("/")
        expect(mobile_page.get_by_role("heading", name="Каталог книг")).to_be_visible()
        expect(mobile_page.get_by_role("button", name="Найти")).to_be_visible()
        assert mobile_page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
        capture(mobile_page, "mobile")
        assert not browser_errors, browser_errors
        print("Chromium: каталог и фильтры, пустая выдача, регистрация, отказ входа, вход, HttpOnly, CSRF, добавление, статус и оценка, удаление, смена пароля, выход и мобильная вёрстка — пройдено.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="http://127.0.0.1:8766")
    parser.add_argument("--chromium", help="Path to a local Chromium executable")
    parser.add_argument("--screenshots", type=Path)
    options = parser.parse_args()
    demo(options.base_url.rstrip("/"), options.chromium, options.screenshots)
