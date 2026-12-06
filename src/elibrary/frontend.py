"""Standalone Jinja2 service used by Docker Compose."""
from fastapi import FastAPI

from .web import install_web

app = FastAPI(title="Читальня", openapi_url=None, docs_url=None, redoc_url=None)
install_web(app)
