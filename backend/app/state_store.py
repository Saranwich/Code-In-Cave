from __future__ import annotations

import sqlite3
from datetime import datetime, timezone
from pathlib import Path


class StateStore:
    """Minimal SQLite state store for solved status and auto-saved editor drafts."""

    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA journal_mode=WAL;")
        return conn

    def _init_db(self) -> None:
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS progress (
                    track_id TEXT NOT NULL,
                    lesson_id TEXT NOT NULL,
                    solved INTEGER NOT NULL DEFAULT 0,
                    solved_at TEXT,
                    PRIMARY KEY (track_id, lesson_id)
                );

                CREATE TABLE IF NOT EXISTS drafts (
                    track_id TEXT NOT NULL,
                    lesson_id TEXT NOT NULL,
                    language TEXT NOT NULL,
                    file_path TEXT NOT NULL,
                    content TEXT NOT NULL,
                    updated_at TEXT NOT NULL,
                    PRIMARY KEY (track_id, lesson_id, language, file_path)
                );
                """
            )

    def get_solved_set(self, track_id: str | None = None) -> set[tuple[str, str]]:
        with self._connect() as conn:
            if track_id is not None:
                rows = conn.execute(
                    "SELECT track_id, lesson_id FROM progress WHERE track_id = ? AND solved = 1",
                    (track_id,),
                ).fetchall()
            else:
                rows = conn.execute(
                    "SELECT track_id, lesson_id FROM progress WHERE solved = 1"
                ).fetchall()
        return {(row["track_id"], row["lesson_id"]) for row in rows}

    def is_solved(self, track_id: str, lesson_id: str) -> bool:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT solved FROM progress WHERE track_id = ? AND lesson_id = ?",
                (track_id, lesson_id),
            ).fetchone()
        return bool(row and row["solved"])

    def mark_solved(self, track_id: str, lesson_id: str, solved: bool = True) -> None:
        now = datetime.now(timezone.utc).isoformat() if solved else None
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO progress (track_id, lesson_id, solved, solved_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(track_id, lesson_id)
                DO UPDATE SET solved = excluded.solved, solved_at = COALESCE(progress.solved_at, excluded.solved_at)
                """,
                (track_id, lesson_id, 1 if solved else 0, now),
            )

    def get_drafts(self, track_id: str, lesson_id: str) -> dict[str, dict[str, str]]:
        """Returns {language: {file_path: content}}."""
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT language, file_path, content FROM drafts WHERE track_id = ? AND lesson_id = ?",
                (track_id, lesson_id),
            ).fetchall()
        result: dict[str, dict[str, str]] = {}
        for row in rows:
            result.setdefault(row["language"], {})[row["file_path"]] = row["content"]
        return result

    def save_drafts(
        self,
        track_id: str,
        lesson_id: str,
        language: str,
        files: list[tuple[str, str]],
    ) -> None:
        now = datetime.now(timezone.utc).isoformat()
        with self._connect() as conn:
            conn.executemany(
                """
                INSERT INTO drafts (track_id, lesson_id, language, file_path, content, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
                ON CONFLICT(track_id, lesson_id, language, file_path)
                DO UPDATE SET content = excluded.content, updated_at = excluded.updated_at
                """,
                [(track_id, lesson_id, language, path, content, now) for path, content in files],
            )

    def delete_drafts(
        self,
        track_id: str,
        lesson_id: str,
        language: str | None = None,
    ) -> None:
        with self._connect() as conn:
            if language is not None:
                conn.execute(
                    "DELETE FROM drafts WHERE track_id = ? AND lesson_id = ? AND language = ?",
                    (track_id, lesson_id, language),
                )
            else:
                conn.execute(
                    "DELETE FROM drafts WHERE track_id = ? AND lesson_id = ?",
                    (track_id, lesson_id),
                )
