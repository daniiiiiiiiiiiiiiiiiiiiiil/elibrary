# Электронная библиотека

Веб-приложение для поиска книг и ведения личной коллекции. API поддерживает управление каталогом. PostgreSQL хранит книги, авторов, жанры, аккаунты и статусы чтения.

## Локальный запуск

Требуются Python 3.12, [uv](https://docs.astral.sh/uv/) и Docker Compose. Из корня репозитория подготовьте локальный файл окружения. Первый запуск создаёт случайные значения для PostgreSQL и JWT.

```bash
if [ ! -e .env ]; then
  (umask 077; python3 -c 'from secrets import token_urlsafe; print("POSTGRES_PASSWORD=" + token_urlsafe(24)); print("JWT_SECRET=" + token_urlsafe(48))' > .env)
fi

export UV_CACHE_DIR="$PWD/.uv-cache"
uv sync --locked
docker compose up -d --wait db
PYTHONPATH=src uv run --locked python -m elibrary.migrate
PYTHONPATH=src uv run --locked python -m elibrary.seed
uv run --locked uvicorn elibrary.main:app --app-dir src --host 127.0.0.1 --port 8766
```

Переменные и значения портов описаны в [.env.example](.env.example). При использовании `DATABASE_URL` укажите URL вида `postgresql+psycopg://...`. Пароль PostgreSQL задаётся при создании тома. Схему применяет мигратор, а контейнер сохраняет данные в томе `pgdata`.

```bash
curl -fsS http://127.0.0.1:8766/health
curl -fsS 'http://127.0.0.1:8766/api/books?limit=2'
```

Интерфейс Читальни доступен по `/`. Swagger UI доступен по `/docs`, спецификация — по `/api/openapi.yaml`. Для отображения Swagger UI браузеру нужен доступ к jsDelivr.

## Подключение DBeaver

В DBeaver на машине, где работает Docker, выберите PostgreSQL и укажите хост `127.0.0.1`, порт `55432`, базу и пользователя `elibrary`. Если значения переопределены в `.env`, используйте их. Пароль берётся из `POSTGRES_PASSWORD` в локальном `.env`. Нажмите **Test Connection**, затем выполните в редакторе SQL:

```sql
SELECT current_database(), current_setting('server_version');
SELECT id, title, published_on FROM books ORDER BY id;
```

## Демонстрация API

В локальной демонстрационной базе создайте администратора `demo-admin@example.com` с собственным паролем. Скрипт сохраняет существующие данные и не перезаписывает пароль существующего администратора. Затем в том же терминале запустите сценарий против уже работающего API. Для запросов сценарий вызывает `curl`.

```bash
export UV_CACHE_DIR="$PWD/.uv-cache"
read -rs -p 'Пароль демо-администратора: ' DEMO_ADMIN_PASSWORD
printf '\n'
export DEMO_ADMIN_PASSWORD
PYTHONPATH=src uv run --locked python -m elibrary.seed --with-admin
uv run --locked python scripts/demo_api.py
unset DEMO_ADMIN_PASSWORD
```

Сценарий регистрирует двух тестовых читателей, проверяет фильтры, права доступа, изменение статуса и оценки и удаление записи. Временная книга, автор и жанр удаляются после прогона. Тестовые аккаунты остаются в демонстрационной БД.

## Управление сеансами

Защищённые маршруты принимают `Authorization: Bearer <JWT>`. Каждый токен действует один час.

- `POST /api/auth/logout` отзывает предъявленный JWT и возвращает `204`. Остальные сеансы остаются активными.
- `PATCH /api/users/me/password` принимает JSON с `current_password` и `new_password`. При успехе сервер возвращает `204` и завершает все ранее созданные сеансы пользователя, включая текущий.
- После обновления и применения миграции `002_token_revocation.sql` владельцам старых JWT нужно войти заново.

Для проверки запустите сервер и выполните `uv run --locked python scripts/demo_auth.py`. Сценарий обращается к API через cURL, создаёт тестового читателя и проверяет обновление пароля, отзыв токена и права доступа. Используйте отдельную демонстрационную БД.

## Веб-интерфейс

Jinja2 рендерит каталог, карточку книги, регистрацию, вход, коллекцию и аккаунт. Маршруты веб-интерфейса обращаются к существующим REST-обработчикам через HTTPX ASGITransport внутри того же приложения. Каталог передаёт `search`, `author_id`, `genre_id` и параметры страницы в `GET /api/books`. После успешных изменений формы используют перенаправление HTTP 303.

JWT хранится в HttpOnly-cookie с SameSite=Lax. При HTTPS также используется Secure. Формы проверяют CSRF-токен. Серверное завершение сеанса и смена пароля используют существующие маршруты API.

Для прогона в браузере используйте отдельную демонстрационную БД с тремя книгами из seed и запущенный сервер. Скрипту нужен Playwright. Вместо установки его браузера можно передать путь к системному Chromium.

```bash
export UV_CACHE_DIR="$PWD/.uv-cache"
uv run --locked --with playwright python -m playwright install chromium
uv run --locked --with playwright python scripts/demo_ui.py --screenshots /tmp/elibrary-ui
```

Сценарий оставляет в демонстрационной БД тестовый аккаунт. Скриншоты сохраняются только при указании `--screenshots`.

## Материалы

| Путь | Содержимое |
| --- | --- |
| [src/elibrary/](src/elibrary/) | FastAPI, ORM-модели, аутентификация, мигратор и заполнение данными |
| [api/openapi.yaml](api/openapi.yaml) | Контракт API |
| [db/migrations/](db/migrations/) | Версионированные SQL-миграции PostgreSQL |
| [docs/report.md](docs/report.md) | Архитектурный отчёт первого этапа |
| [docs/database-report.docx](docs/database-report.docx) | Отчёт о БД и бэкенде |
| [docs/api-demo.pptx](docs/api-demo.pptx) | Презентация с результатами прогона API |
| [docs/lab2-api-report.docx](docs/lab2-api-report.docx) | Лабораторная № 2, отчёт о CRUD и авторизации |
| [docs/lab2-auth-demo.pptx](docs/lab2-auth-demo.pptx) | Лабораторная № 2, демонстрация авторизации |
| [docs/lab3-auth-report.docx](docs/lab3-auth-report.docx) | Лабораторная № 3, отчёт о JWT и управлении сеансами |
| [docs/lab3-auth-demo.pptx](docs/lab3-auth-demo.pptx) | Лабораторная № 3, демонстрация входа, выхода и смены пароля |
| [docs/lab4-ui-report.docx](docs/lab4-ui-report.docx) | Лабораторная № 4, интерфейс, шаблоны и скриншоты |
| [docs/lab4-ui-demo.pptx](docs/lab4-ui-demo.pptx) | Лабораторная № 4, демонстрация пользовательских сценариев |
