import os
from functools import lru_cache
from pathlib import Path
from typing import Annotated

from dotenv import load_dotenv
from fastapi import Depends
from sqlalchemy import URL, create_engine
from sqlalchemy.orm import Session

ROOT = Path(__file__).resolve().parents[2]
load_dotenv(ROOT / ".env")


@lru_cache
def engine():
    url = os.getenv("DATABASE_URL")
    if not url:
        password = os.environ.get("POSTGRES_PASSWORD")
        if not password:
            raise RuntimeError("Set POSTGRES_PASSWORD or DATABASE_URL")
        url = URL.create(
            "postgresql+psycopg",
            username=os.getenv("POSTGRES_USER", "elibrary"),
            password=password,
            host=os.getenv("POSTGRES_HOST", "127.0.0.1"),
            port=int(os.getenv("POSTGRES_PORT", "55432")),
            database=os.getenv("POSTGRES_DB", "elibrary"),
        )
    return create_engine(url, pool_pre_ping=True)


def session():
    with Session(engine(), expire_on_commit=False) as db:
        yield db


DB = Annotated[Session, Depends(session)]
