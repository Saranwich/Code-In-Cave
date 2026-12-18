# Code in Cave — Local-First Coding Practice & Grader Platform

A fast, minimalist split-pane coding practice workbench inspired by Boot.dev and generalized for **any topic** — learning new programming languages, Competitive Programming / algorithms, or custom CLI/SQL drills.

## Included Starter Track

- **Learn Go** (`courses/learn-go/`) — 16 chapters, 95 atomic micro-lessons following a **one concept per lesson** progression from variables, structs, and interfaces to local Go modules, channels, `-race`-checked mutexes, generics, and enums.

## Features

- **File-Based Course Packs (`courses/`)**: Git-friendly Markdown + YAML tracks designed for both manual and AI-assisted authoring. See [COURSE_SPEC.md](./COURSE_SPEC.md) and [AGENTS.md](./AGENTS.md).
- **3 Grader Modes**:
  - `test`: Unit-test / harness grading (`go test -json`, `-race` detector, `pytest`, `cargo test`, `node --test`)
  - `io`: Competitive programming stdin/stdout judge (`AC`, `WA`, `TLE`, `RE`, `CE`, expected/actual diff viewer, custom stdin playground)
  - `custom`: Shell command escape hatch for SQL, CLI, or arbitrary checks
- **Flexible Languages & Multi-File Tabs**: Fixed single-language tracks or LeetCode-style language switcher (`cpp`, `python`, `go`, etc.), plus lightweight multi-file tabs with read-only test/module files.
- **Minimalist Workbench**: Matte charcoal dark UI with restrained Catppuccin pastel accents, syntax-highlighted Markdown & Monaco Editor, local SQLite persistence (`.data/state.db`) for solved status and debounced auto-save drafts, and keyboard shortcuts (`Cmd+Enter` Run, `Cmd+Shift+Enter` Submit).

## Project Structure

```text
Code-In-Cave/
├── backend/              # FastAPI API, course loader, subprocess grader, SQLite store
├── frontend/             # React + TypeScript + Tailwind v4 + Monaco Editor
├── courses/              # File-based tracks (starter: learn-go/)
├── .agents/skills/       # AI course-authoring skill (atomic retention-first rules)
├── AGENTS.md             # Workspace instructions for AI coding sessions
├── COURSE_SPEC.md        # Course pack schema & pedagogy spec
└── dev.sh                # One-command local dev launcher
```

## Quick Start

Requires Python (`uv`), Node.js (`npm`), and the compiler/runtime for the track you practice (e.g., `go` for Learn Go, `g++`/`python3` for CP).

```bash
./dev.sh
```

- Frontend: `http://localhost:5173`
- Backend API: `http://127.0.0.1:8000`

## Authoring New Tracks

Add a new folder under `courses/<track-id>/` following [COURSE_SPEC.md](./COURSE_SPEC.md). If using an AI coding agent in this repository, it will automatically follow [AGENTS.md](./AGENTS.md) and `.agents/skills/course-authoring/SKILL.md` to build atomic, step-by-step lessons without compressing concepts.

## Verification & Tests

```bash
# Verify grader engine, API, and all course starters/solutions
cd backend && uv run pytest -v

# Lint, typecheck, and build frontend
cd frontend && npm run lint && npx tsc --noEmit && npm run build
```
