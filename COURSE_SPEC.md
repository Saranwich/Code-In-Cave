# Course Pack Specification (`COURSE_SPEC.md`)

This platform loads all tracks, chapters, and problems directly from the `courses/` directory. You can author new tracks manually or ask an AI assistant to generate a complete course pack following this exact layout.

## Directory Layout

```text
courses/
└── <track-id>/
    ├── track.yaml
    └── 01-<chapter-slug>/
        ├── chapter.yaml
        └── 01-<lesson-slug>/
            ├── lesson.md        # Markdown explanation + Assignment
            ├── problem.yaml     # Metadata, languages, files, grader config
            ├── starter/         # Initial files shown in the editor
            ├── solution/        # Reference solution (used by Solution modal & CI verifier)
            └── tests/           # Optional hidden tests (or sample/ & hidden/ for io mode)
```

## `track.yaml`

```yaml
id: algorithms-101
title: Algorithms 101
description: Problem-based practice covering binary search, DP, and graphs.
default_language: python
tags: [algorithms, cp]
```

## `chapter.yaml`

```yaml
id: binary-search
title: Binary Search
description: Monotonic predicates and O(log N) search.
order: 1
```

## `problem.yaml` — 3 Grader Modes

### 1. `test` Mode (Language Tracks — Boot.dev Style)

Runs the language's unit test suite (`go test -json -v ./...`, `pytest -v`, `cargo test`, `node --test`).

```yaml
id: ch04-01-functions
title: Functions & Signatures
order: 1
difficulty: beginner          # beginner | easy | medium | hard
language: go                  # Fixed single language
tags: [functions, go]
hints:
  - "In Go, parameter types come after parameter names."
grader:
  mode: test
  timeout_sec: 15
  flags: ["-race"]            # Optional extra runner flags (e.g. Go race detector)
files:
  - path: main.go             # Editable by default
  - path: main_test.go
    readonly: true            # Visible read-only tab
```

Multi-file / nested paths (e.g. Go packages) are supported naturally:
```yaml
files:
  - path: go.mod
    readonly: true
  - path: calc/calc.go
  - path: main.go
  - path: main_test.go
    readonly: true
```

### 2. `io` Mode (Algorithms / Competitive Programming Judge)

Reads `stdin` and compares `stdout` against test cases with `AC`, `WA`, `TLE`, `RE`, `CE` verdicts. Supports switching languages via `languages: [...]` and custom stdin on `Run`.

```yaml
id: two-sum-io
title: Two Sum (Sorted)
order: 1
difficulty: easy
languages: [cpp, python, go]
default_language: cpp
tags: [two-pointers, algorithms]
grader:
  mode: io
  timeout_sec: 2.0
```

Place test files under `tests/sample/*.in` + `*.out` (run on `Run` and shown in lesson pane) and `tests/hidden/*.in` + `*.out` (run on `Submit`), or list them inline under `grader.cases`.

Per-language starter/solution files live in `starter/<lang>/` and `solution/<lang>/`. If omitted, the platform automatically provides each language's clean default template.

### 3. `custom` Mode (Escape Hatch for SQL, CLI, System Design, etc.)

Runs an arbitrary shell check inside the isolated temp workspace; exit code `0` means `PASS`.

```yaml
id: sql-top-customers
title: Top 3 Customers
order: 1
difficulty: easy
language: sql
tags: [sql, sqlite]
grader:
  mode: custom
  timeout_sec: 5
  command: 'sqlite3 data.db < solution.sql | diff -u expected.txt -'
files:
  - path: solution.sql
```

## Pedagogy & Writing Guidelines

Keep lessons fast, focused, and effortless to read:

- **One concept per lesson:** Teach strictly one atomic idea per lesson (for example, split `Structs`, `Nested Structs`, `Anonymous Structs`, `Embedded Structs`, and `Struct Methods` into separate lessons instead of bundling them).
- **Concise prose (~60–110 words before `## Assignment`):** Use 1–2 short paragraphs plus 1–2 brief fenced code blocks (4–10 lines). Avoid textbook walls of text and unnecessary subsections.
- **Focused assignment:** End with `## Assignment`, a one-sentence prompt, and 2–4 crisp bullet points for one small coding task (typically 3–15 lines of code to write).
- **Clear failure diagnostics:** Starter code should fail unit tests with readable `got` / `want` diffs, and reference solutions must pass cleanly.

## Verifying New Course Packs

Run the integrity verifier to guarantee every starter fails and every reference solution passes:

```bash
cd backend && uv run pytest tests/test_courses_integrity.py -v
```
