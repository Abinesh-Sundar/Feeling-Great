"""Database initialization and connection management (SQLite locally, PostgreSQL via DATABASE_URL)."""

from __future__ import annotations

import json
import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator

DEFAULT_DB_PATH = Path(__file__).resolve().parent.parent / "data" / "feeling_great.db"


def load_local_env() -> None:
    """Load key=value pairs from app/.env or repo-root .env if present (without overriding OS env)."""
    app_dir = Path(__file__).resolve().parent.parent
    for env_path in (app_dir / ".env", app_dir.parent / ".env"):
        if not env_path.is_file():
            continue
        for raw_line in env_path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val

SQLITE_SCHEMA_SQL = """
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS exercise_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    exercise_id TEXT NOT NULL,
    chapter_id TEXT NOT NULL,
    section_id TEXT NOT NULL,
    title TEXT NOT NULL,
    session_tag TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    scores_json TEXT NOT NULL DEFAULT '{}',
    notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_entries_exercise_date
    ON exercise_entries (exercise_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_entries_chapter
    ON exercise_entries (chapter_id, created_at DESC);

CREATE TABLE IF NOT EXISTS assessment_summaries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_id INTEGER NOT NULL,
    assessment_type TEXT NOT NULL,
    phase TEXT NOT NULL DEFAULT 'single',
    total_score REAL NOT NULL,
    max_score REAL NOT NULL,
    severity TEXT NOT NULL,
    suicidal_flag INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    FOREIGN KEY (entry_id) REFERENCES exercise_entries(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_summaries_type_date
    ON assessment_summaries (assessment_type, created_at DESC);

CREATE TABLE IF NOT EXISTS app_preferences (
    key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
"""

PG_SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS exercise_entries (
    id SERIAL PRIMARY KEY,
    exercise_id TEXT NOT NULL,
    chapter_id TEXT NOT NULL,
    section_id TEXT NOT NULL,
    title TEXT NOT NULL,
    session_tag TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    scores_json TEXT NOT NULL DEFAULT '{}',
    notes TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_entries_exercise_date
    ON exercise_entries (exercise_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_entries_chapter
    ON exercise_entries (chapter_id, created_at DESC);

CREATE TABLE IF NOT EXISTS assessment_summaries (
    id SERIAL PRIMARY KEY,
    entry_id INTEGER NOT NULL REFERENCES exercise_entries(id) ON DELETE CASCADE,
    assessment_type TEXT NOT NULL,
    phase TEXT NOT NULL DEFAULT 'single',
    total_score REAL NOT NULL,
    max_score REAL NOT NULL,
    severity TEXT NOT NULL,
    suicidal_flag INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_summaries_type_date
    ON assessment_summaries (assessment_type, created_at DESC);

CREATE TABLE IF NOT EXISTS app_preferences (
    key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
"""


def get_database_url() -> str | None:
    """Return PostgreSQL connection string if configured via DATABASE_URL."""
    url = os.environ.get("DATABASE_URL", "").strip()
    if url.startswith("postgres://"):
        return "postgresql://" + url[len("postgres://"):]
    if url.startswith("postgresql://"):
        return url
    return None


class _DualCursor:
    """Thin cursor wrapper normalizing SQLite and PostgreSQL results."""

    def __init__(self, raw_cur: Any, is_pg: bool) -> None:
        self._cur = raw_cur
        self._is_pg = is_pg

    @property
    def rowcount(self) -> int:
        return self._cur.rowcount

    @property
    def lastrowid(self) -> int | None:
        return getattr(self._cur, "lastrowid", None)

    def fetchone(self) -> Any:
        return self._cur.fetchone()

    def fetchall(self) -> list[Any]:
        return self._cur.fetchall()


class DbConnection:
    """Unified connection supporting both SQLite and PostgreSQL."""

    def __init__(self, raw_conn: Any, is_pg: bool) -> None:
        self._conn = raw_conn
        self.is_pg = is_pg

    def _adapt_sql(self, sql: str) -> str:
        return sql.replace("?", "%s") if self.is_pg else sql

    def execute(self, sql: str, params: tuple[Any, ...] | list[Any] = ()) -> _DualCursor:
        adapted = self._adapt_sql(sql)
        cur = self._conn.execute(adapted, params)
        return _DualCursor(cur, self.is_pg)

    def execute_insert(self, sql: str, params: tuple[Any, ...] | list[Any] = ()) -> int:
        """Execute an INSERT and return the newly created integer id."""
        if self.is_pg:
            adapted = self._adapt_sql(sql.rstrip().rstrip(";")) + " RETURNING id"
            row = self._conn.execute(adapted, params).fetchone()
            return int(row["id"] if isinstance(row, dict) else row[0])
        cur = self._conn.execute(sql, params)
        return int(cur.lastrowid)


def init_db(db_path: Path | str = DEFAULT_DB_PATH, database_url: str | None = None) -> Path | str:
    """Initialize SQLite or PostgreSQL database and create tables if they do not exist."""
    pg_url = database_url if database_url is not None else get_database_url()
    if pg_url:
        import psycopg
        from psycopg.rows import dict_row

        with psycopg.connect(pg_url, row_factory=dict_row) as conn:
            for stmt in [s.strip() for s in PG_SCHEMA_SQL.split(";") if s.strip()]:
                conn.execute(stmt)
            conn.commit()
        return pg_url

    path = Path(db_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(path) as conn:
        conn.executescript(SQLITE_SCHEMA_SQL)
        conn.commit()
    return path


@contextmanager
def get_connection(
    db_path: Path | str = DEFAULT_DB_PATH,
    database_url: str | None = None,
) -> Iterator[DbConnection]:
    """Yield a unified DbConnection for SQLite or PostgreSQL."""
    pg_url = database_url if database_url is not None else get_database_url()
    if pg_url:
        import psycopg
        from psycopg.rows import dict_row

        conn = psycopg.connect(pg_url, row_factory=dict_row)
        wrapped = DbConnection(conn, is_pg=True)
        try:
            yield wrapped
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()
        return

    conn = sqlite3.connect(Path(db_path))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    wrapped = DbConnection(conn, is_pg=False)
    try:
        yield wrapped
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def row_to_entry_dict(row: Any) -> dict:
    """Convert an exercise_entries row to a JSON-serializable dictionary."""
    return {
        "id": row["id"],
        "exercise_id": row["exercise_id"],
        "chapter_id": row["chapter_id"],
        "section_id": row["section_id"],
        "title": row["title"],
        "session_tag": row["session_tag"],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
        "payload": json.loads(row["payload_json"]),
        "scores": json.loads(row["scores_json"]) if row["scores_json"] else {},
        "notes": row["notes"],
    }
