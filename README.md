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

## Setup & Installation

### 1. Prerequisites

**Core (required):**
- `git`
- Python 3.11+ and [`uv`](https://docs.astral.sh/uv/)
- Node.js 20+ and `npm`

**Track runtimes (install what you practice):**
- **Learn Go:** `go` (`1.22+`)
- **SQL tracks:** `sqlite3` (pre-installed on macOS)
- **CLI / Text Processing tracks:** `bash` (pre-installed on macOS/Linux)
- **Competitive Programming / Algorithms:** `g++` (C++20), `python3`, or `go`
- **Rust tracks:** `rustc` / `cargo`

On macOS with Homebrew:

```bash
brew install uv node go sqlite
```

### 2. Clone & Install Dependencies

```bash
git clone https://github.com/Saranwich/Code-In-Cave.git
cd Code-In-Cave

# Backend (creates backend/.venv and installs dependencies)
cd backend && uv sync

# Frontend
cd ../frontend && npm install
```

### 3. Run Locally

From the repository root:

```bash
./dev.sh
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://127.0.0.1:8000`

Or run each service manually in separate terminals:

```bash
# Terminal 1 — Backend
cd backend && uv run uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Progress and code drafts are stored locally in `.data/state.db` (ignored by git). Delete `.data/state.db` if you ever want a clean reset.

## Authoring New Tracks

Add a new folder under `courses/<track-id>/` following [COURSE_SPEC.md](./COURSE_SPEC.md).

If using an AI coding agent in this repository, simply open a new session and say what you want to learn (e.g., *"I want to learn SQL"* or *"อยากเรียน text processing"*). The agent automatically follows [AGENTS.md](./AGENTS.md) and `.agents/skills/course-authoring/SKILL.md` to propose an atomic syllabus first, then build and verify one chapter at a time.

## Verification & Tests

```bash
# Verify grader engine, API, and all course starters/solutions
cd backend && uv run pytest -v

# Lint, typecheck, and build frontend
cd frontend && npm run lint && npx tsc --noEmit && npm run build
```
