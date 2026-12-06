from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException

from . import accounts, catalog, web
from .errors import ERRORS

CONTRACT = Path(__file__).resolve().parents[2] / "api" / "openapi.yaml"
CONTRACT_URL = "/api/openapi.yaml"

app = FastAPI(title="Электронная библиотека", openapi_url=None, docs_url=None, redoc_url=None)


app.include_router(catalog.router)
app.include_router(accounts.router)
app.mount("/static", StaticFiles(directory=web.WEB_DIR / "static"), name="static")
app.include_router(web.router)


@app.exception_handler(HTTPException)
async def http_error(_: Request, exc: HTTPException):
    return JSONResponse(
        {"code": ERRORS.get(exc.status_code, "http_error"), "message": str(exc.detail)},
        status_code=exc.status_code, headers=exc.headers,
    )


@app.exception_handler(RequestValidationError)
async def validation_error(_: Request, exc: RequestValidationError):
    # Report the field path and omit raw request values such as passwords.
    field = ".".join(str(part) for part in exc.errors()[0]["loc"])
    return JSONResponse(
        {"code": "validation_error", "message": f"Проверьте поле {field}"},
        status_code=400,
    )


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get(CONTRACT_URL, include_in_schema=False)
def openapi_contract() -> FileResponse:
    return FileResponse(CONTRACT, media_type="application/yaml")


@app.get("/docs", include_in_schema=False)
def swagger_ui():
    return get_swagger_ui_html(
        openapi_url=CONTRACT_URL,
        title="Электронная библиотека — API",
    )
