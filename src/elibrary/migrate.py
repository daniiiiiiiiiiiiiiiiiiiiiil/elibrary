"""Apply forward SQL migrations from the repository root."""
import hashlib
import re

from .database import ROOT, engine

MIGRATIONS = ROOT / "db" / "migrations"


def main():
    with engine().begin() as connection:
        connection.exec_driver_sql("SELECT pg_advisory_xact_lock(174365901)")
        connection.exec_driver_sql("""
            CREATE TABLE IF NOT EXISTS schema_migrations (
                filename text PRIMARY KEY,
                checksum text NOT NULL,
                applied_at timestamptz NOT NULL DEFAULT now()
            )
        """)
        applied = dict(connection.exec_driver_sql(
            "SELECT filename, checksum FROM schema_migrations"
        ).all())
        files = sorted(MIGRATIONS.glob("[0-9][0-9][0-9]_*.sql"))
        if set(applied).difference(path.name for path in files):
            raise RuntimeError("Applied migration is missing from the repository")

        for path in files:
            raw = path.read_bytes()
            checksum = hashlib.sha256(raw).hexdigest()
            if path.name in applied:
                if applied[path.name] != checksum:
                    raise RuntimeError(f"Applied migration changed: {path.name}")
                continue
            # The initial migration can also be run directly with psql.
            sql = re.sub(r"\ABEGIN;\s*|\s*COMMIT;\s*\Z", "", raw.decode("utf-8"))
            connection.exec_driver_sql(sql)
            connection.exec_driver_sql(
                "INSERT INTO schema_migrations (filename, checksum) VALUES (%s, %s)",
                (path.name, checksum),
            )
            print(f"Applied {path.name}")
    print("Schema is up to date")


if __name__ == "__main__":
    main()
