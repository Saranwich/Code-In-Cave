# Code in Cave — Local-First Coding Practice & Grader Platform

A fast, minimalist split-pane coding practice workbench inspired by Boot.dev and generalized for **any topic** — learning new programming languages, competitive programming / algorithms, or custom CLI/SQL drills.

## Features

- **File-based Course Packs (`courses/`)**: Git-friendly Markdown + YAML tracks that are trivial to author or generate with AI. See [COURSE_SPEC.md](./COURSE_SPEC.md).
- **3 Grader Modes**:
  - `test`: Unit-test / harness grading (`go test -json`, `-race` detector, `pytest`, `cargo test`, `node --test`)
  - `io`: Competitive programming stdin/stdout judge (`AC`, `WA`, `TLE`, `RE`, `CE`, diff viewer, custom stdin playground)
  - `custom`: Shell command escape hatch for SQL, CLI, or arbitrary checks
- **Flexible Languages & Multi-file Tabs**: Fixed-language tracks or LeetCode-style language switcher; lightweight multi-file tabs with read-only test/module files.
- **Minimalist Workbench**: Dark split-pane UI with Monaco Editor, auto-save drafts + solved status in local SQLite (`.data/state.db`), and keyboard shortcuts (`Cmd+Enter` Run, `Cmd+Shift+Enter` Submit).

## Quick Start

```bash
./dev.sh
```

- Frontend: `http://localhost:5173`
- Backend API: `http://127.0.0.1:8000`

## Running Tests

```bash
cd backend && uv run pytest -v
```
