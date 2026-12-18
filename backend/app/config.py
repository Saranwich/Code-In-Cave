from __future__ import annotations

import os
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent

COURSES_DIR = Path(os.environ.get("COURSES_DIR", str(PROJECT_ROOT / "courses"))).resolve()
STATE_DB_PATH = Path(
    os.environ.get("STATE_DB_PATH", str(PROJECT_ROOT / ".data" / "state.db"))
).resolve()

DEFAULT_TIMEOUT_SEC = 10.0
MAX_OUTPUT_BYTES = 128 * 1024  # 128 KB cap per stream to prevent memory blowup
