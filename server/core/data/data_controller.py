import os
from typing import Any, Iterable, Optional, Sequence

from psycopg_pool import ConnectionPool
from dotenv import load_dotenv
from data.auth.auth_access import AuthAccessMixin

load_dotenv()


def _build_dsn_from_env() -> Optional[str]:

    host = os.getenv("POSTGRES_HOST")
    port = os.getenv("POSTGRES_PORT", "5432")
    db = os.getenv("POSTGRES_DB") or os.getenv("POSTGRES_DATABASE")
    user = os.getenv("POSTGRES_USER")
    password = os.getenv("POSTGRES_PASSWORD")

    if all([host, port, db, user, password]):
        return f"postgresql://{user}:{password}@{host}:{port}/{db}"

    return None


class DatabaseController(AuthAccessMixin):
    def __init__(
        self,
        conninfo: Optional[str] = None,
        *,
        min_size: int = 1,
        max_size: int = 10,
        kwargs: Optional[dict[str, Any]] = None,
    ) -> None:
        dsn = conninfo or _build_dsn_from_env()
        if not dsn:
            raise RuntimeError(
                "Postgres connection not configured. "
                "Set DATABASE_URL or POSTGRES_HOST/PORT/DB/USER/PASSWORD in your .env."
            )

        min_size = int(os.getenv("PGPOOL_MIN_SIZE", min_size))
        max_size = int(os.getenv("PGPOOL_MAX_SIZE", max_size))

        self._pool = ConnectionPool(
            dsn,
            min_size=min_size,
            max_size=max_size,
            kwargs=kwargs or {},
        )

    def execute(
        self,
        query: str,
        params: Optional[Sequence[Any]] = None,
        *,
        commit: bool = False,
    ) -> int:
        with self._pool.connection() as conn, conn.cursor() as cur:
            cur.execute(query, params)
            if commit:
                conn.commit()
            return cur.rowcount

    def fetch_one(
        self,
        query: str,
        params: Optional[Sequence[Any]] = None,
    ) -> Optional[tuple[Any, ...]]:
        with self._pool.connection() as conn, conn.cursor() as cur:
            cur.execute(query, params)
            return cur.fetchone()

    def fetch_all(
        self,
        query: str,
        params: Optional[Sequence[Any]] = None,
    ) -> list[tuple[Any, ...]]:
        with self._pool.connection() as conn, conn.cursor() as cur:
            cur.execute(query, params)
            return cur.fetchall()

    def iter_rows(
        self,
        query: str,
        params: Optional[Sequence[Any]] = None,
        *,
        arraysize: int = 500,
    ) -> Iterable[tuple[Any, ...]]:
        with self._pool.connection() as conn, conn.cursor() as cur:
            cur.execute(query, params)
            while rows := cur.fetchmany(arraysize):
                yield from rows

    def close(self) -> None:
        self._pool.close()

    def __del__(self) -> None:
        self.close()