FROM python:3.12-slim AS dependencies
COPY --from=ghcr.io/astral-sh/uv:0.13.9 /uv /usr/local/bin/uv
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN --mount=type=secret,id=build_ca \
    if [ -f /run/secrets/build_ca ]; then export SSL_CERT_FILE=/run/secrets/build_ca; fi; \
    uv sync --locked --no-dev --no-cache --no-install-project --system-certs

FROM python:3.12-slim
WORKDIR /app
ENV PATH="/app/.venv/bin:$PATH" PYTHONPATH="/app/src" PYTHONDONTWRITEBYTECODE="1" PYTHONUNBUFFERED="1"
COPY --from=dependencies /app/.venv /app/.venv
COPY --chown=10001:10001 src/elibrary/*.py ./src/elibrary/
COPY --chown=10001:10001 api/ ./api/
COPY --chown=10001:10001 db/migrations/ ./db/migrations/
USER 10001:10001
EXPOSE 8000
CMD ["uvicorn", "elibrary.api:app", "--host", "0.0.0.0", "--port", "8000"]
