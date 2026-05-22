import sqlite3
from contextlib import contextmanager
from pathlib import Path

from app.core.config import settings
from app.db.schema import SCHEMA


@contextmanager
def get_connection():
    """Yield a SQLite connection with row factory for dict-like access."""
    conn = sqlite3.connect(settings.sqlite_path)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    """Create database file and tables if they don't exist."""
    db_path = Path(settings.sqlite_path)
    db_path.parent.mkdir(parents=True, exist_ok=True)

    with get_connection() as conn:
        conn.executescript(SCHEMA)