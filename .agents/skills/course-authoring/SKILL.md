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

Always consult [COURSE_SPEC.md](../../../COURSE_SPEC.md) for the exact YAML/directory schema and [backend/app/runner/languages.py](../../../backend/app/runner/languages.py) for exact supported language IDs.

---

## 1. Core Pedagogy: Anti-Compression & Step-by-Step Retention

Why rushed courses fail: cramming 2–3 operators or ideas into one lesson makes the learner feel like they "get it" while reading, then blank out a week later. LLMs naturally try to compress syllabi to look concise — you MUST actively resist that bias.

### A. Concrete Scale Benchmarks (Anti-Shrinking Anchors)
- **Full Core Track:** Typically **10–16 chapters** and **~85–130 atomic lessons** total (matching `courses/learn-go/`'s 16 chapters / 95 lessons). Never compress a major discipline (SQL, CLI/Text Processing, Rust, Python, CP Algorithms) into a shallow 5–6 chapter overview.
- **Core Chapter Size:** Typically **7–13 atomic micro-lessons** per foundational chapter (smaller specialized chapters may have 5–7, never artificially compressed by bundling).

### B. Mechanical Anti-Bundling Rules (One Concept = One Lesson)
1. **One Operator / Clause / Command / Pattern = One Lesson:** Never rationalize merging two independent features into a "theme" lesson.
2. **Compound-Title Red Flag:** Scan every lesson title for `&`, `and`, `/`, `+`, or comma lists (`A, B & C`). Any compound title is **presumed bundled and MUST be split**, except for one inseparable grammatical pair (e.g., `if / else`, `try / catch`, `panic / recover`, `break / continue`).
3. **Pure Synthesis Rule:** End-of-chapter Synthesis lesson(s) MUST introduce **zero** new syntax, operators, flags, or pitfalls. Teach every pitfall in its own dedicated Stage 3 lesson first, then add 1–2 pure Stage 4 synthesis challenges afterward.
4. **Zero Untaught-Concept Leak:** Never require or sneak in syntax, clauses, flags, or commands that have not been taught yet in the current or earlier lessons (e.g., do not sneak `ORDER BY` into a `SELECT`-only lesson or `tr` into a `wc` lesson before `tr` is taught).

#### Concrete BAD vs. GOOD Splits (All Archetypes)

| Archetype | BAD (Bundled — Forbidden) | GOOD (Atomic — Required) |
|---|---|---|
| **Language** | `Structs, Nested & Anonymous Structs` | (1) `Structs` · (2) `Nested Structs` · (3) `Anonymous Structs` |
| **SQL** | `AND, OR & Parentheses` | (1) `Combining Filters with AND` · (2) `Matching Alternatives with OR` · (3) `Negating Conditions with NOT` · (4) `Pitfall: AND vs. OR Precedence` |
| **SQL** | `Ranges with BETWEEN & Lists with IN` | (1) `Matching Value Lists with IN` · (2) `Inclusive Ranges with BETWEEN` · (3) `Excluding Sets with NOT IN` |
| **SQL** | `Pattern Matching with LIKE (% and _)` | (1) `Substring & Prefix Matching with LIKE (%)` · (2) `Fixed-Length Patterns with LIKE (_)` |
| **SQL** | `The NULL Trap & Filtering Synthesis` | (1) `Pitfall: Missing Values with IS NULL` · (2) `Filtering Synthesis Challenge` (zero new syntax) |
| **CLI / Shell** | `Sorting & Deduplicating (sort & uniq)` | (1) `Lexicographic Sorting with sort` · (2) `Numeric Sorting Trap (sort -n)` · (3) `Pitfall: uniq Adjacency Requirement (sort \| uniq)` · (4) `Counting Frequencies with uniq -c` |
| **CP / Algo** | `Binary Search (Lower & Upper Bound)` | (1) `Exact Target Loop Invariant` · (2) `First True (Lower Bound)` · (3) `Last True (Upper Bound)` · (4) `Pitfall: Midpoint Overflow & Infinite Loop` |

### C. Mandatory 4-Stage Scaffolding Ladder (Inside Every Chapter)
1. **Stage 1 — Bare Primitive / Mental Model (1–3 lessons):** Isolate the core syntax, clause, command, or invariant with zero distracting complexity.
2. **Stage 2 — Individual Mechanics & Variants (3–6 lessons):** Give each operator, option, flag, or variant its own focused rep.
3. **Stage 3 — Dedicated Pitfalls & Edge Cases (1–3 lessons):** Dedicate standalone lessons to classic real-world traps (`AND`/`OR` precedence, `= NULL` vs `IS NULL`, `NOT IN` + `NULL`, `uniq` without pre-sorting, `sort` lexicographic vs numeric, backing-array mutation, off-by-one boundary, 64-bit overflow).
4. **Stage 4 — Pure Synthesis Practice (1–2 lessons):** Combine ONLY concepts already drilled in this and earlier chapters — **zero new concepts introduced**.

### D. Mandatory Syllabus Approval Gate & Self-Audit
When the user asks to learn or create a track, **DO NOT write any course files yet**.

**Step 1 — Silent Self-Audit (Before Responding):** Check your draft syllabus against all 4 gates and fix any failure before showing it:
- [ ] **Scale Gate:** Full track has ~10–16 chapters (~85–130 atomic lessons), and Chapter 1 has 7–13 atomic micro-lessons.
- [ ] **Compound-Title Gate:** Zero lessons bundle 2+ distinct operators, clauses, commands, or concepts (`&`, `and`, `,`, `/`).
- [ ] **Pitfall Isolation Gate:** Chapter 1 has at least 1–2 dedicated Stage 3 pitfall lessons separate from basic syntax.
- [ ] **Pure Synthesis Gate:** The final 1–2 lessons of Chapter 1 introduce zero new keywords/operators/flags.

**Step 2 — Present Cleanly & Confirm Pacing:**
Keep the proposal scannable (respecting low cognitive overload):
1. **Track Summary (2–3 lines):** Track `id`, `language`, grader `mode`, total chapters, and total estimated atomic lessons.
2. **Full Track Roadmap Table:** Markdown table with columns `Ch`, `Chapter Title`, `Lessons`, and `Core Focus` covering all chapters so the user sees the full mastery depth at a glance.
3. **Full Atomic Breakdown of Chapter 1:** Numbered list showing every single lesson in Chapter 1 (`Lesson Title`, `Stage`, and the exact **ONE** concept it drills).
4. **Confirm Pacing:** Ask if the granularity looks right and confirm starting with **Chapter 1** (default: build **one chapter at a time**, presenting each next chapter's atomic list before building it).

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
- **Avoid:** Markdown tables, extra `##` subheadings before `## Assignment`, textbook walls of text, and sneaking untaught concepts into the prose or assignment.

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
   - Keep the problem clean and stripped of story noise so the learner masters boundary logic without off-by-one errors.
2. **Core Variants (2–4 lessons, one variant per lesson):**
   - Separate distinct variants into separate lessons (e.g., *Exact Search* vs *First True / Lower Bound* vs *Last True / Upper Bound*, or *Fixed Window* vs *Variable Shrinking Window*).
3. **Classic Trap / Complexity Drill (1–2 lessons):**
   - Specifically target traps learners repeatedly miss: `int64` / `long long` overflow, negative numbers / zero-edge boundaries, or why `O(N^2)` times out and must become `O(N)` / `O(N log N)`.
4. **Pure Applied / Twist Synthesis (2–3 lessons):**
   - Real contest-style applications where the learner must recognize the pattern themselves, combining only already-drilled mechanics.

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
- Configure `languages: [cpp, python, go]` (default `cpp` unless the user prefers another default).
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

Always verify exact language IDs in `backend/app/runner/languages.py` (`sql` -> `solution.sql`, `shell` -> `script.sh`).

### SQL Tracks (`language: sql`, `mode: custom`)
- **Ephemeral DB per run:** Recreate `app.db` from `schema.sql` every run (never mutate shared state).
- **Read-only schema tab:** Attach `schema.sql` (with `CREATE TABLE` + intentional seed `INSERT` rows) as `readonly: true` in `problem.yaml`.
- **Proven Grader Recipe (`problem.yaml`):**
  ```yaml
  grader:
    mode: custom
    timeout_sec: 5
    command: |
      set -euo pipefail
      rm -f app.db
      sqlite3 app.db < schema.sql
      sqlite3 -header -column -nullvalue NULL app.db < solution.sql > actual.txt
      if ! diff -u expected.txt actual.txt; then
        echo ""
        echo "--- Your query output ---"
        cat actual.txt
        exit 1
      fi
      cat actual.txt
  ```
- **Trap-Catching Seed Data:** Intentionally plant rows in `schema.sql` that catch classic mistakes (e.g., odd numbers for integer division, exact boundary values for `>=` / `BETWEEN`, empty string `''` alongside `NULL` for `IS NULL`, rows that leak through if `AND`/`OR` parentheses are missing, unmatched rows for `LEFT JOIN`, duplicates for `DISTINCT`).
- **Generated `expected.txt` Only:** Always generate `tests/expected.txt` by running the exact grader/sqlite3 command on the reference solution — never hand-type column alignment or padding.
- **Deterministic Row Order:** Ensure output row order is unambiguous — once `ORDER BY` is taught, specify tie-breaking sort order explicitly in assignments; before `ORDER BY` is taught, use clean primary-key table scan order with no ambiguous shuffles.
- **Tight `lesson.md` (20–38 lines):** Teach strictly ONE clause, operator, join type, window frame, or pitfall per lesson.

### CLI & Text Processing Tracks (`language: shell`, `mode: custom`)
- **Read-only sample files:** Attach realistic input files (`access.log`, `users.csv`, `notes.txt`, etc.) as `readonly: true` tabs in `problem.yaml`.
- **Proven Grader Recipe (`problem.yaml`):**
  ```yaml
  grader:
    mode: custom
    timeout_sec: 5
    command: |
      set -euo pipefail
      bash script.sh > actual.txt
      if ! diff -u expected.txt actual.txt; then
        echo ""
        echo "--- Your script output ---"
        cat actual.txt
        exit 1
      fi
      cat actual.txt
  ```
- **Strict macOS / BSD Compatibility:** The local machine runs macOS (BSD userland). Every reference solution and grader command MUST avoid GNU-only flags:
  - Avoid `grep -P` (use `grep -E` or `awk` instead).
  - Avoid `sed -r` (use `sed -E`) and `sed -i` without `''` (prefer stdout pipelines over in-place mutation).
  - Avoid GNU-only `awk` functions (`gensub`, `asort`, 3-arg `match`), `sort -V`, or GNU `xargs -r`.
  - **BSD `wc` Whitespace Gotcha:** On macOS BSD, `wc` pads numbers with leading spaces and prints the filename when given a file argument (vs. count-only when reading from stdin/pipe). Always generate `tests/expected.txt` by running the actual reference `script.sh` locally (never hand-type spaces!), and make the assignment unambiguous about file argument vs. piped stdin.
  - **Pipeline `SIGPIPE` Gotcha:** In `starter/script.sh` and `solution/script.sh`, **omit `set -o pipefail`** (use `#!/usr/bin/env bash` with `set -eu` or plain commands) so valid Unix pipelines like `cat big.log | head -n 5` never spuriously fail with exit code 141 (`SIGPIPE`) when downstream commands close stdin early.
- **Trap-Catching Input Data:** Plant edge-case lines in the sample files (e.g., unsorted duplicates for `uniq`, multi-digit numbers like `2` vs `10` for `sort -n`, mixed case, whitespace/tabs, literal dots `.` in regex drills).
- **Tight `lesson.md` (20–38 lines):** Teach strictly ONE command, flag behavior, pipeline mechanic, or pitfall per lesson.

---

## 5. Explicit Anti-Patterns (Never Do These)

- **Never** cram 2+ distinct operators, clauses, commands, or subtopics into one lesson.
- **Never** combine first-time teaching of a new feature/pitfall with a chapter's final Synthesis challenge.
- **Never** write course files before the user approves the atomic syllabus.
- **Never** shrink a core mastery track to 5–6 chapters or a core chapter to 4–6 compressed lessons.
- **Never** write long textbook essays before `## Assignment`.
- **Never** leak the intended algorithm in the title or prose of an end-of-chapter synthesis CP problem.
- **Never** create CP hidden tests with only toy inputs (`N <= 20`) when teaching an `O(N log N)` or `O(N)` algorithm.
- **Never** put full solution code inside `hints:`.

---

## 6. Mandatory Verification Before Finishing

After authoring or editing any lessons:

1. Run the course integrity verifier (confirms every starter fails and every reference solution passes):
   ```bash
   cd backend && uv run pytest tests/test_courses_integrity.py -v
   ```
2. **Pitfall Negative-Control Check:** For every **Stage 3 (Pitfall)** lesson, verify (mentally or via quick command) that the classic buggy solution (e.g., missing `AND`/`OR` parentheses, `= NULL`, integer division without `1.0`, reversed `head | tail`, unsorted `uniq`) actually produces DIFFERENT output and **fails** against your seed/input data.
3. Audit every generated `lesson.md` and `problem.yaml`:
   - 20–38 lines, clean blank lines around code blocks, strictly ONE concept per lesson, zero untaught-concept leaks, and zero new syntax in Synthesis lessons.
   - `tests/expected.txt` generated directly by running the reference solution locally (never hand-typed padding).
   - Starter fails cleanly with helpful diff output; reference solution passes deterministically.
4. For CP `io` lessons with complexity constraints: verify hidden tests include boundary, overflow, and large-`N` stress cases passing well under `timeout_sec`.
