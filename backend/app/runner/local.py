from __future__ import annotations

import os
import signal
import subprocess
import time
from pathlib import Path

from app.config import MAX_OUTPUT_BYTES
from app.runner.base import CommandResult


def safe_write_files(workspace: Path, files: dict[str, str]) -> None:
    """Safely materialize relative paths inside workspace, blocking path traversal."""
    root = workspace.resolve()
    for rel_path, content in files.items():
        if not rel_path or rel_path.startswith("/") or "\\" in rel_path:
            raise ValueError(f"Invalid file path: {rel_path!r}")
        target = (root / rel_path).resolve()
        if target != root and root not in target.parents:
            raise ValueError(f"Path escapes workspace: {rel_path!r}")
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")


def _truncate(data: bytes) -> str:
    if len(data) <= MAX_OUTPUT_BYTES:
        return data.decode("utf-8", errors="replace")
    kept = data[:MAX_OUTPUT_BYTES].decode("utf-8", errors="replace")
    return kept + "\n... [output truncated]"


class LocalSubprocessExecutor:
    """Runs commands locally in an isolated temp dir with strict process-group timeout cleanup."""

    def run(
        self,
        cmd: list[str],
        cwd: Path,
        *,
        stdin: str = "",
        timeout_sec: float = 10.0,
        env: dict[str, str] | None = None,
        shell: bool = False,
    ) -> CommandResult:
        merged_env = os.environ.copy()
        if env:
            merged_env.update(env)

        start = time.perf_counter()
        proc = subprocess.Popen(
            cmd if not shell else " ".join(cmd),
            cwd=str(cwd),
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            env=merged_env,
            shell=shell,
            start_new_session=True,
        )

        timed_out = False
        try:
            stdout_b, stderr_b = proc.communicate(
                input=stdin.encode("utf-8"),
                timeout=timeout_sec,
            )
            exit_code = proc.returncode
        except subprocess.TimeoutExpired:
            timed_out = True
            self._kill_process_group(proc)
            stdout_b, stderr_b = proc.communicate()
            exit_code = -1

        duration_ms = round((time.perf_counter() - start) * 1000.0, 2)
        return CommandResult(
            exit_code=exit_code,
            stdout=_truncate(stdout_b),
            stderr=_truncate(stderr_b),
            duration_ms=duration_ms,
            timed_out=timed_out,
        )

    @staticmethod
    def _kill_process_group(proc: subprocess.Popen[bytes]) -> None:
        try:
            pgid = os.getpgid(proc.pid)
            os.killpg(pgid, signal.SIGKILL)
        except ProcessLookupError:
            pass
        except OSError:
            proc.kill()
