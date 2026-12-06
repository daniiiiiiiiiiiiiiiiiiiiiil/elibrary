"""Server-rendered client of the library's REST API."""
import asyncio
import os
import re
from hmac import compare_digest
from pathlib import Path
from secrets import token_urlsafe
from typing import Annotated
from urllib.parse import urlencode

import httpx
from fastapi import APIRouter, Depends, FastAPI, Request
from fastapi.responses import RedirectResponse, Response
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

WEB_DIR = Path(__file__).parent
TEMPLATES = Jinja2Templates(directory=WEB_DIR / "templates")
router = APIRouter(include_in_schema=False)
SESSION_COOKIE = "elibrary_session"
CSRF_COOKIE = "elibrary_csrf"
STATUSES = {"planned": "Хочу прочитать", "reading": "Читаю", "finished": "Прочитано"}
NOTICES = {
    "registered": "Аккаунт создан. Войдите, чтобы продолжить.",
    "password": "Пароль изменён. Войдите с новым паролем.",
    "added": "Книга добавлена в вашу коллекцию.",
    "saved": "Статус и оценка сохранены.",
    "removed": "Книга удалена из вашей коллекции.",
}
PAGE_SIZE = 12


@router.get("/_health")
def web_health() -> dict[str, str]:
    return {"status": "ok"}


def install_web(app: FastAPI):
    app.mount("/static", StaticFiles(directory=WEB_DIR / "static"), name="static")
    app.include_router(router)


class APIError(Exception):
    def __init__(self, status: int, message: str):
        self.status = status
        super().__init__(message)


class LibraryAPI:
    def __init__(self, client: httpx.AsyncClient, token: str | None):
        self.client = client
        self.token = token

    async def request(self, method: str, path: str, **kwargs):
        try:
            response = await self.client.request(method, "/api" + path, **kwargs)
        except httpx.RequestError as error:
            raise APIError(503, "Сервис временно недоступен. Попробуйте позже.") from error
        if response.status_code >= 500:
            raise APIError(503, "Сервис временно недоступен. Попробуйте позже.")
        try:
            payload = response.json() if response.content else None
        except ValueError as error:
            raise APIError(502, "Не удалось получить данные. Попробуйте позже.") from error
        if response.is_error:
            message = payload.get("message") if isinstance(payload, dict) else None
            raise APIError(response.status_code, message or "Запрос не выполнен.")
        return payload


    async def user(self):
        if not self.token:
            return None
        try:
            return await self.request("GET", "/users/me")
        except APIError as error:
            if error.status == 401:
                return None
            raise


async def api_client(request: Request):
    token = request.cookies.get(SESSION_COOKIE)
    if token and not re.fullmatch(r"[A-Za-z0-9._-]+", token):
        token = None
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    base_url = os.getenv("API_BASE_URL")
    transport = None if base_url else httpx.ASGITransport(app=request.app, raise_app_exceptions=False)
    async with httpx.AsyncClient(
        transport=transport, base_url=base_url or "http://library.internal", headers=headers,
        timeout=httpx.Timeout(8, connect=3), trust_env=False,
    ) as client:
        yield LibraryAPI(client, token)


API = Annotated[LibraryAPI, Depends(api_client)]


def set_cookie(response: Response, request: Request, name: str, value: str, max_age: int):
    response.set_cookie(name, value, max_age=max_age, httponly=True, secure=request.url.scheme == "https", samesite="lax")


def render(request: Request, template: str, *, user=None, status_code: int = 200, **context):
    csrf = request.cookies.get(CSRF_COOKIE) or token_urlsafe(32)
    response = TEMPLATES.TemplateResponse(
        request, template,
        {"user": user, "csrf": csrf, "statuses": STATUSES, **context},
        status_code=status_code,
    )
    response.headers["Cache-Control"] = "no-store"
    if CSRF_COOKIE not in request.cookies:
        set_cookie(response, request, CSRF_COOKIE, csrf, 7200)
    return response


def error_page(request: Request, error: APIError, *, user=None):
    return render(request, "error.html", user=user, status_code=error.status, error=str(error))


async def read_form(request: Request):
    async with request.form(max_fields=12, max_files=0) as form:
        data = dict(form)
    expected = request.cookies.get(CSRF_COOKIE, "")
    supplied = data.pop("csrf", "")
    if not expected or not isinstance(supplied, str) or not compare_digest(expected.encode(), supplied.encode()):
        raise APIError(403, "Форма устарела. Вернитесь на страницу и отправьте её снова.")
    return data


def redirect(url: str):
    return RedirectResponse(url, status_code=303, headers={"Cache-Control": "no-store"})


def login_target(value: str):
    if re.fullmatch(r"/(?:collection|account|books/[1-9][0-9]{0,18})", value):
        return value
    return "/"


def login_redirect(target: str):
    return redirect("/login?" + urlencode({"next": login_target(target)}))


def end_session(request: Request, url: str):
    response = redirect(url)
    secure = request.url.scheme == "https"
    response.delete_cookie(SESSION_COOKIE, secure=secure, httponly=True, samesite="lax")
    response.delete_cookie(CSRF_COOKIE, secure=secure, httponly=True, samesite="lax")
    return response


async def references(api: LibraryAPI):
    authors, genres = await asyncio.gather(api.request("GET", "/authors"), api.request("GET", "/genres"))
    return (
        {author["id"]: f'{author["first_name"]} {author["last_name"]}' for author in authors},
        {genre["id"]: genre["name"] for genre in genres},
    )


def present_book(book, authors, genres):
    return {
        **book,
        "authors": [authors[item] for item in book["author_ids"] if item in authors],
        "genres": [genres[item] for item in book["genre_ids"] if item in genres],
        "year": (book["published_on"] or "")[:4],
        "cover": book["id"] % 5,
    }


@router.get("/")
async def home(request: Request, api: API):
    filters = {name: request.query_params.get(name, "").strip() for name in ("search", "genre_id", "author_id")}
    try:
        try:
            page = max(1, min(int(request.query_params.get("page", "1")), 10**12))
        except ValueError:
            page = 1
        query = {key: value for key, value in filters.items() if value}
        user, (authors, genres), results = await asyncio.gather(
            api.user(), references(api),
            api.request("GET", "/books", params={**query, "limit": PAGE_SIZE, "offset": (page - 1) * PAGE_SIZE}),
        )
    except APIError as error:
        return error_page(request, error)
    pages = max(1, (results["total"] + PAGE_SIZE - 1) // PAGE_SIZE)
    if page > pages:
        return redirect("/?" + urlencode({**query, "page": pages}) + "#catalog")
    return render(
        request, "catalog.html", user=user, filters=filters, authors=authors, genres=genres,
        books=[present_book(book, authors, genres) for book in results["items"]],
        total=results["total"], page=page, pages=pages,
        previous_url="/?" + urlencode({**query, "page": page - 1}) + "#catalog" if page > 1 else None,
        next_url="/?" + urlencode({**query, "page": page + 1}) + "#catalog" if page < pages else None,
    )


@router.get("/books/{book_id:int}")
async def book_page(request: Request, book_id: int, api: API):
    try:
        user, (authors, genres), book = await asyncio.gather(
            api.user(), references(api), api.request("GET", f"/books/{book_id}"),
        )
        saved = False
        if user:
            try:
                await api.request("GET", f"/users/me/books/{book_id}")
                saved = True
            except APIError as error:
                if error.status != 404:
                    raise
    except APIError as error:
        return error_page(request, error)
    return render(request, "book.html", user=user, book=present_book(book, authors, genres), saved=saved)


@router.get("/login")
async def login_page(request: Request, api: API):
    try:
        if await api.user():
            return redirect("/")
    except APIError as error:
        return error_page(request, error)
    return render(
        request, "auth.html", mode="login", next_path=login_target(request.query_params.get("next", "")),
        notice=NOTICES.get(request.query_params.get("notice")),
    )


@router.get("/register")
async def register_page(request: Request, api: API):
    try:
        if await api.user():
            return redirect("/")
    except APIError as error:
        return error_page(request, error)
    return render(request, "auth.html", mode="register")


async def submit_auth(request: Request, api: LibraryAPI, mode: str):
    data = {}
    next_path = "/"
    try:
        data = await read_form(request)
        next_path = login_target(data.pop("next", ""))
        result = await api.request("POST", f"/auth/{mode}", json=data)
    except APIError as error:
        return render(
            request, "auth.html", mode=mode, next_path=next_path, name=data.get("name", ""),
            email=data.get("email", ""), error=str(error), status_code=error.status,
        )
    if mode == "register":
        return redirect("/login?notice=registered")
    response = redirect(next_path)
    set_cookie(response, request, SESSION_COOKIE, result["access_token"], result["expires_in"])
    set_cookie(response, request, CSRF_COOKIE, token_urlsafe(32), 7200)
    return response


@router.post("/login")
async def login(request: Request, api: API):
    return await submit_auth(request, api, "login")


@router.post("/register")
async def register(request: Request, api: API):
    return await submit_auth(request, api, "register")


@router.post("/logout")
async def logout(request: Request, api: API):
    try:
        await read_form(request)
        await api.request("POST", "/auth/logout")
    except APIError as error:
        if error.status != 401:
            return error_page(request, error)
    return end_session(request, "/")


async def collection_page(request: Request, api: API, *, error: APIError | None = None):
    status = request.query_params.get("status", "")
    if status not in STATUSES:
        status = ""
    try:
        user = await api.user()
        if user is None:
            return login_redirect("/collection")
        (authors, genres), entries = await asyncio.gather(
            references(api), api.request("GET", "/users/me/books", params={"status": status} if status else {}),
        )
    except APIError as failure:
        if failure.status == 401:
            return login_redirect("/collection")
        return error_page(request, failure)
    for entry in entries:
        entry["book"] = present_book(entry["book"], authors, genres)
    return render(
        request, "collection.html", user=user, entries=entries, active_status=status,
        notice=NOTICES.get(request.query_params.get("notice")), error=str(error) if error else None,
        status_code=error.status if error else 200,
    )


@router.get("/collection")
async def collection(request: Request, api: API):
    return await collection_page(request, api)


@router.post("/collection/add/{book_id:int}")
async def add_book(request: Request, book_id: int, api: API):
    try:
        await read_form(request)
        await api.request("POST", "/users/me/books", json={"book_id": book_id})
    except APIError as error:
        if error.status == 401:
            return login_redirect(f"/books/{book_id}")
        if error.status == 409:
            return redirect("/collection")
        return error_page(request, error)
    return redirect("/collection?notice=added")


async def change_entry(request: Request, book_id: int, api: LibraryAPI, method: str):
    try:
        data = await read_form(request)
        path = f"/users/me/books/{book_id}"
        if method == "PATCH":
            await api.request("PATCH", path, json={"status": data.get("status"), "rating": data.get("rating") or None})
        else:
            await api.request("DELETE", path)
    except APIError as error:
        if error.status == 401:
            return login_redirect("/collection")
        return await collection_page(request, api, error=error)
    return redirect("/collection?notice=" + ("saved" if method == "PATCH" else "removed"))


@router.post("/collection/{book_id:int}/save")
async def save_entry(request: Request, book_id: int, api: API):
    return await change_entry(request, book_id, api, "PATCH")


@router.post("/collection/{book_id:int}/remove")
async def remove_entry(request: Request, book_id: int, api: API):
    return await change_entry(request, book_id, api, "DELETE")


@router.get("/account")
async def account(request: Request, api: API):
    try:
        user = await api.user()
    except APIError as error:
        return error_page(request, error)
    if not user:
        return login_redirect("/account")
    return render(request, "account.html", user=user)


@router.post("/account/password")
async def password(request: Request, api: API):
    user = None
    try:
        user = await api.user()
        if user is None:
            return login_redirect("/account")
        data = await read_form(request)
        await api.request("PATCH", "/users/me/password", json=data)
    except APIError as error:
        if error.status == 401:
            return login_redirect("/account")
        return render(request, "account.html", user=user, error=str(error), status_code=error.status)
    return end_session(request, "/login?notice=password")
