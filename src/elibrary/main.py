from pathlib import Path

from fastapi import FastAPI
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.responses import FileResponse

CONTRACT = Path(__file__).resolve().parents[2] / "api" / "openapi.yaml"
CONTRACT_URL = "/api/openapi.yaml"

app = FastAPI(title="Электронная библиотека", openapi_url=None, docs_url=None, redoc_url=None)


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
        title="Электронная библиотека — проект API",
    )
