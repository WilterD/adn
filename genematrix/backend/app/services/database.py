import sqlite3
from contextlib import contextmanager
from typing import Optional, List, Dict, Any
from datetime import datetime
import os

from app.core.config import settings


class Database:
    def __init__(self, db_path: Optional[str] = None):
        if db_path is None:
            db_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "genematrix.db")
        self.db_path = db_path
        self._init_db()

    def _get_connection(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    @contextmanager
    def get_connection(self):
        conn = self._get_connection()
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    def _init_db(self):
        with self.get_connection() as conn:
            cursor = conn.cursor()

            cursor.execute("""
                CREATE TABLE IF NOT EXISTS users (
                    id TEXT PRIMARY KEY,
                    email TEXT UNIQUE NOT NULL,
                    name TEXT NOT NULL,
                    hashed_password TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    is_active INTEGER DEFAULT 1
                )
            """)

            cursor.execute("""
                CREATE TABLE IF NOT EXISTS sequences (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    type TEXT NOT NULL,
                    sequence TEXT NOT NULL,
                    length INTEGER NOT NULL,
                    gc_content REAL,
                    created_at TEXT NOT NULL,
                    created_by TEXT,
                    FOREIGN KEY (created_by) REFERENCES users(id)
                )
            """)

            cursor.execute("""
                CREATE TABLE IF NOT EXISTS analyses (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    reference TEXT NOT NULL,
                    type TEXT NOT NULL,
                    status TEXT DEFAULT 'created',
                    created_at TEXT NOT NULL,
                    completed_at TEXT,
                    created_by TEXT,
                    config TEXT,
                    FOREIGN KEY (created_by) REFERENCES users(id)
                )
            """)

            cursor.execute("""
                CREATE TABLE IF NOT EXISTS variants (
                    id TEXT PRIMARY KEY,
                    analysis_id TEXT NOT NULL,
                    chromosome TEXT NOT NULL,
                    position INTEGER NOT NULL,
                    ref TEXT NOT NULL,
                    alt TEXT NOT NULL,
                    type TEXT NOT NULL,
                    gene TEXT,
                    impact TEXT DEFAULT 'MODIFIER',
                    consequence TEXT,
                    sift TEXT,
                    polyphen TEXT,
                    cadd REAL,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (analysis_id) REFERENCES analyses(id)
                )
            """)

            cursor.execute("""
                CREATE TABLE IF NOT EXISTS hypotheses (
                    id TEXT PRIMARY KEY,
                    analysis_id TEXT,
                    type TEXT NOT NULL,
                    title TEXT NOT NULL,
                    description TEXT,
                    confidence REAL DEFAULT 0.0,
                    variants TEXT,
                    evidence TEXT,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (analysis_id) REFERENCES analyses(id)
                )
            """)

            cursor.execute("CREATE INDEX IF NOT EXISTS idx_sequences_user ON sequences(created_by)")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_analyses_user ON analyses(created_by)")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_variants_analysis ON variants(analysis_id)")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_hypotheses_analysis ON hypotheses(analysis_id)")

    def execute(self, query: str, params: tuple = ()) -> sqlite3.Cursor:
        with self.get_connection() as conn:
            return conn.execute(query, params)

    def fetch_one(self, query: str, params: tuple = ()) -> Optional[Dict]:
        with self.get_connection() as conn:
            cursor = conn.execute(query, params)
            row = cursor.fetchone()
            return dict(row) if row else None

    def fetch_all(self, query: str, params: tuple = ()) -> List[Dict]:
        with self.get_connection() as conn:
            cursor = conn.execute(query, params)
            return [dict(row) for row in cursor.fetchall()]

    def insert(self, table: str, data: Dict) -> str:
        columns = ", ".join(data.keys())
        placeholders = ", ".join(["?" for _ in data])
        query = f"INSERT INTO {table} ({columns}) VALUES ({placeholders})"
        with self.get_connection() as conn:
            cursor = conn.execute(query, tuple(data.values()))
            return list(data.values())[0]

    def update(self, table: str, id: str, data: Dict) -> bool:
        set_clause = ", ".join([f"{k} = ?" for k in data.keys()])
        query = f"UPDATE {table} SET {set_clause} WHERE id = ?"
        with self.get_connection() as conn:
            cursor = conn.execute(query, tuple(list(data.values()) + [id]))
            return cursor.rowcount > 0

    def delete(self, table: str, id: str) -> bool:
        with self.get_connection() as conn:
            cursor = conn.execute(f"DELETE FROM {table} WHERE id = ?", (id,))
            return cursor.rowcount > 0


db = Database()