from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Protocol


@dataclass(frozen=True)
class CommandResult:
    exit_code: int
    stdout: str
    stderr: str
    duration_ms: float
    timed_out: bool = False


class Executor(Protocol):
    """Execution seam allowing local subprocesses now and Docker sandboxes later."""

    def run(
        self,
        cmd: list[str],
        cwd: Path,
        *,
        stdin: str = "",
        timeout_sec: float = 10.0,
        env: dict[str, str] | None = None,
        shell: bool = False,
    ) -> CommandResult: ...
