from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

ERRORS = {
    400: "validation_error",
    401: "unauthorized",
    403: "forbidden",
    404: "not_found",
    409: "conflict",
}


def problem(status: int, message: str):
    headers = {"WWW-Authenticate": "Bearer"} if status == 401 else None
    return HTTPException(status, message, headers)


def save(db: Session):
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        if exc.orig.sqlstate == "23505":
            raise problem(409, "Ресурс с таким уникальным значением уже существует") from exc
        if exc.orig.sqlstate in {"23503", "23502", "23514"}:
            raise problem(400, "Данные нарушают ограничения базы") from exc
        raise
