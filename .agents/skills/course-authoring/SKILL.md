---
name: course-authoring
description: >-
  Author high-retention, atomic course packs and problem sets for the Code in Cave platform
  (programming languages, Competitive Programming / Algorithms, SQL, CLI / Text Processing,
  and System Design primitives). Use whenever the user says they want to learn or practice a
  topic (e.g. "อยากเรียน SQL", "อยากเรียน text processing", "I want to learn Rust") OR asks
  to create, expand, split, or redesign any track, chapter, or lesson under `courses/`.
---

# Code in Cave Course Authoring Guide (Retention-First & Atomic)

This skill defines how to design and write courses in `courses/` so the learner builds **durable mental models and muscle memory**, not a superficial illusion of understanding.

Always consult [COURSE_SPEC.md](../../../COURSE_SPEC.md) for the exact YAML/directory schema.

---

## 1. Core Pedagogy: Anti-Compression & Step-by-Step Retention

Why rushed courses fail: cramming 3 concepts into 1 giant lesson or jumping straight to hard problems makes the learner feel like they "get it" while reading, then blank out a week later.

Follow these rules strictly:

1. **One Concept = One Lesson:** Never bundle multiple subtopics into one lesson (e.g., never write "Structs, Nested Structs & Anonymous Structs" in one lesson — make 3 separate lessons).
2. **Never compress to save turns or files:** If a chapter genuinely has 8–12 distinct ideas or patterns, author 8–12 focused lessons. Quality of progression beats speed.
3. **Mandatory Syllabus Gate before writing:**
   - First propose the full chapter-by-chapter **atomic lesson list** (title + the exact ONE concept or invariant each lesson drills).
   - Ask the user whether to generate **one chapter at a time** (preferred for deep learning/iteration) or multiple chapters at once.
   - Do not start writing lesson files until the granularity is approved.
4. **Build via a 4-Stage Scaffolding Ladder inside every chapter:**
   - **Stage 1 — Bare Primitive / Mental Model:** Isolate the core syntax or invariant with zero distracting complexity.
   - **Stage 2 — Individual Mechanics & Variants:** Give each variant its own short rep.
   - **Stage 3 — Pitfalls & Edge Cases:** Dedicate a lesson specifically to the classic bug (backing-array mutation, nil dereference, off-by-one boundary, 64-bit overflow, data race).
   - **Stage 4 — Synthesis Practice (1–2 short problems):** Combine ONLY concepts already drilled in this chapter and earlier chapters — never sneak in untaught concepts.

---

## 2. Track Archetype A: Language & Systems Tracks (`mode: test`)

Examples: Go, Rust, Python, TypeScript, System Design Primitives, Data Structures from Scratch.

### `lesson.md` Budget & Layout
- **Length:** 20–38 lines total (~60–110 words before `## Assignment`).
- **Structure:**
  1. `# <Lesson Title>`
  2. 1–2 short paragraphs (1–3 sentences each) introducing the single concept.
  3. 1–2 brief fenced code blocks (4–10 lines each) with blank lines above and below.
  4. `## Assignment` with a one-sentence setup and 2–4 crisp bullet points for **one focused coding task** (typically 3–15 lines of code to write).
- **Avoid:** Markdown tables, extra `##` subheadings before `## Assignment`, and textbook walls of text.

### Starter, Tests, & Solution
- `starter/` should compile and fail unit test assertions with clear `got` / `want` diagnostics (unless the lesson explicitly teaches fixing a compile/type error).
- `starter/*_test.*` (`readonly: true`) must test normal cases and edge cases cleanly, and must fail fast (never hang/deadlock until timeout).
- `hints:` in `problem.yaml`: 1–2 concise one-line nudges, never full code.

---

## 3. Track Archetype B: Competitive Programming & Algorithms (`mode: io`)

Examples: Binary Search, Two Pointers, Sliding Window, Prefix Sums, Graphs, DP, Greedy, Segment Trees.

### Chapter Pacing Ladder (Never Jump Straight to Hard Problems)
Every CP topic chapter MUST progress gradually so the learner internalizes the **invariant**, not memorized code templates:

1. **Invariant / Bare Mechanic Drill (1–2 lessons):**
   - Teach the exact single invariant (e.g., loop invariant `[lo, hi]` for Binary Search, window validity condition for Sliding Window, state definition + transition for 1D DP).
   - Keep the problem clean and stripped of story noise so the learner masters the exact boundary logic without off-by-one errors.
2. **Core Variants (1–3 lessons, one variant per lesson):**
   - Separate distinct variants into separate lessons (e.g., *First True / Lower Bound* vs *Last True / Upper Bound*, or *Fixed Window* vs *Variable Shrinking Window*).
3. **Classic Trap / Complexity Drill (1 lesson):**
   - Specifically target a trap learners repeatedly miss: `int64` / `long long` overflow, negative numbers / zero-edge boundaries, or why `O(N^2)` times out and must become `O(N)` / `O(N log N)`.
4. **Applied / Twist Problems (2–3 lessons):**
   - Real contest-style applications (e.g., *Binary Search on Answer*, *Monotonic Feasibility Check*) where the learner must recognize the pattern themselves.

### CP `lesson.md` Layout
- **Teaching lessons (Stages 1–2):**
  - `# <Title>`
  - Concise explanation of the ONE invariant/idea (4–8 lines max) + a tiny visual dry-run trace (3–5 lines) showing how pointers/states move.
  - `## Problem` (clear, concise statement).
  - `## Input` / `## Output` / `## Constraints` (explicit numeric bounds, e.g., `1 <= N <= 2 * 10^5`, `-10^9 <= a[i] <= 10^9`).
- **Practice / Synthesis lessons (Stages 3–4):**
  - **NO algorithm spoiler in `lesson.md`!** Present only `# <Title>`, `## Problem`, `## Input`, `## Output`, `## Constraints`, and brief example explanations if helpful.
  - Put progressive Socratic hints in `problem.yaml` `hints:` (Hint 1 = key observation/invariant question; Hint 2 = complexity or edge-case trap; NEVER spoil full code).

### Multi-Language & Test Case Rigor (`mode: io`)
- Configure `languages: [cpp, python, go]` (default `cpp` unless the user prefers another default) so the learner can practice in their preferred CP language.
- Provide clean reference solutions in `solution/<lang>/` (always include `default_language`, and ideally both `cpp` and `python` when feasible).
- Test cases under `tests/sample/` and `tests/hidden/` MUST include:
  - `tests/sample/` (2–3 small human-traceable cases).
  - `tests/hidden/` covering ALL of:
    1. Minimal & boundary cases (`N = 1`, empty/zero answer, all equal elements, already sorted, reverse sorted).
    2. Overflow & sign traps (values requiring 64-bit `long long` / `int64`, negative numbers if allowed).
    3. **Max-constraint stress case** (generated deterministically by a script, e.g., `N = 100_000` or `200_000`) sized so an `O(N^2)` brute-force gets `TLE` while the intended optimal solution passes comfortably within `timeout_sec`.

---

## 4. Track Archetype C: SQL, CLI & Text Processing (`mode: custom`)

Examples: SQL (`language: sql`), Linux CLI & Text Processing (`language: shell`), Regex, Git, DevOps drills.

Always check `backend/app/runner/languages.py` for exact supported language IDs (`sql` -> `solution.sql`, `shell` -> `script.sh`).

### SQL Tracks (`language: sql`, `mode: custom`)
- Use local `sqlite3` against a fresh ephemeral database per run (never mutate shared state).
- Attach `schema.sql` (containing `CREATE TABLE` + sample `INSERT` rows) as a `readonly: true` tab in `problem.yaml` so the learner can always inspect tables and data while writing `solution.sql`.
- Grade by running `schema.sql` then `solution.sql` (e.g., `sqlite3 -header -column` or CSV/pipe mode) and diffing against `expected.txt` (via `diff -u`) so failures show exact expected vs. actual rows.
- Keep `lesson.md` tight (20–38 lines), teaching one SQL clause, join pattern, window frame, or pitfall (`NULL` semantics, `WHERE` vs `HAVING`, `LEFT JOIN` filter placement) per lesson.

### CLI & Text Processing Tracks (`language: shell`, `mode: custom` or `io`)
- Attach realistic sample input files (e.g., `data.txt`, `access.log`, `users.csv`) as `readonly: true` tabs so the learner can inspect exact formatting.
- **macOS / BSD Compatibility:** The local machine runs macOS (BSD userland). Every reference solution and grader command MUST use POSIX/BSD-compatible flags (e.g., avoid GNU-only `grep -P`, `sed -i` without `''`, or GNU-only `awk`/`sort` extensions).
- Grade by executing `bash script.sh` inside the temp workspace and comparing `stdout` (or generated file output) with `diff -u expected.txt -`.

---

## 5. Explicit Anti-Patterns (Never Do These)

- **Never** cram 2+ unrelated topics into one lesson.
- **Never** skip foundational "simple" drills assuming the learner can jump straight to medium/hard synthesis problems.
- **Never** write long textbook essays before `## Assignment`.
- **Never** leak the intended algorithm in the title or prose of an end-of-chapter synthesis CP problem (let the learner practice pattern recognition).
- **Never** create CP hidden tests with only toy inputs (`N <= 20`) when teaching an `O(N log N)` or `O(N)` algorithm.
- **Never** put full solution code inside `hints:`.

---

## 6. Mandatory Verification Before Finishing

After authoring or editing any lessons:

1. Run the course integrity verifier (confirms every starter fails and every reference solution passes):
   ```bash
   cd backend && uv run pytest tests/test_courses_integrity.py -v
   ```
2. Audit `lesson.md` readability & conciseness (no prose walls, clean blank lines around code blocks, single concept per lesson).
3. For CP `io` lessons with complexity constraints: verify that hidden tests include boundary, overflow, and large-`N` cases and that the reference solution finishes comfortably under `timeout_sec`.
