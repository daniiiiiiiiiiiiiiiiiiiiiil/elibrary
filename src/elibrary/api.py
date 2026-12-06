from pathlib import Path

from fastapi import APIRouter, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.responses import FileResponse, JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import InterfaceError, OperationalError, TimeoutError
from starlette.exceptions import HTTPException

from . import accounts, catalog
from .database import engine
from .errors import ERRORS

CONTRACT = Path(__file__).resolve().parents[2] / "api" / "openapi.yaml"
CONTRACT_URL = "/api/openapi.yaml"

router = APIRouter()


async def database_unavailable(_: Request, __: Exception):
    return JSONResponse(
        {"code": "service_unavailable", "message": "База данных временно недоступна"},
        status_code=503,
    )


async def http_error(_: Request, exc: HTTPException):
    return JSONResponse(
        {"code": ERRORS.get(exc.status_code, "http_error"), "message": str(exc.detail)},
        status_code=exc.status_code, headers=exc.headers,
    )


async def validation_error(_: Request, exc: RequestValidationError):
    # Report the field path and omit raw request values such as passwords.
    field = ".".join(str(part) for part in exc.errors()[0]["loc"])
    return JSONResponse(
        {"code": "validation_error", "message": f"Проверьте поле {field}"},
        status_code=400,
    )


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/ready")
def readiness() -> dict[str, str]:
    with engine().connect() as connection:
        connection.execute(text("SELECT 1"))
    return {"status": "ready"}


@router.get(CONTRACT_URL, include_in_schema=False)
def openapi_contract() -> FileResponse:
    return FileResponse(CONTRACT, media_type="application/yaml")


@router.get("/docs", include_in_schema=False)
def swagger_ui():
    return get_swagger_ui_html(
        openapi_url=CONTRACT_URL,
        title="Электронная библиотека — API",
    )


def create_api() -> FastAPI:
    app = FastAPI(title="Электронная библиотека", openapi_url=None, docs_url=None, redoc_url=None)
    app.include_router(router)
    app.include_router(catalog.router)
    app.include_router(accounts.router)
    for exc in (OperationalError, InterfaceError, TimeoutError):
        app.add_exception_handler(exc, database_unavailable)
    app.add_exception_handler(HTTPException, http_error)
    app.add_exception_handler(RequestValidationError, validation_error)
    return app


app = create_api()
