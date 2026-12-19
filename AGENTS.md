# Code in Cave Workspace Instructions (`AGENTS.md`)

Code in Cave is a local-first, minimalist coding practice & grader workbench (`backend/` FastAPI + `frontend/` React/Monaco + `courses/` file-based course packs).

## Non-Negotiable Course Authoring Rules

**Trigger:** Whenever the user says they want to learn or practice a topic (e.g., *"อยากเรียน SQL"*, *"อยากเรียน text processing"*, *"I want to learn Rust"*, *"create a CP course"*) OR asks to create, expand, or revise any track, chapter, or lesson under `courses/`:

1. **Activate the `course-authoring` skill FIRST:** Read `.agents/skills/course-authoring/SKILL.md`, `COURSE_SPEC.md`, and `backend/app/runner/languages.py` before proposing a syllabus or writing any files.
2. **STOP at the Syllabus Approval Gate:** Never write any course files on the first turn when a user asks to learn a topic. Propose the full track roadmap + detailed atomic Chapter 1 lesson list, and wait for user approval before writing files (default pacing: build **one chapter at a time**).
3. **Never compress or shrink a curriculum:** A full core mastery track (e.g., Go, SQL, Rust, Python, CLI/Text Processing, CP Algorithms) should span roughly **10–16 chapters and ~85–130 atomic lessons** (matching `courses/learn-go`'s 16 chapters / 95 lessons), with **7–13 atomic micro-lessons per core chapter**. Never shrink a core chapter down to 4–6 bundled lessons.
4. **Strictly ONE atomic concept per lesson (Anti-Bundling Rule):**
   - Never combine 2+ distinct operators, clauses, commands, flags, or patterns into one lesson (e.g., never bundle `AND` + `OR` + precedence, `BETWEEN` + `IN`, `LIKE %` + `_`, or `sort` + `uniq`).
   - Treat any lesson title containing `&`, `and`, `/`, `+`, or a comma list as a **red flag** — split it unless it is one inseparable language construct (like `if / else` or `try / catch`).
   - **Pure Synthesis Rule:** End-of-chapter synthesis lesson(s) must introduce **zero** new syntax or pitfalls. Teach every pitfall (e.g., `IS NULL`, `AND`/`OR` precedence, `uniq` adjacency, `int64` overflow) in its own dedicated lesson first, then add 1–2 pure synthesis challenges at the end.
5. **Keep lesson prose tight and breathable:** Aim for 20–38 lines (~60–110 words before `## Assignment`) in teaching lessons — short paragraphs, 1–2 concise code snippets, zero textbook walls of text, and zero sneaky extra concepts.
6. **Verify every lesson automatically:** Always run `cd backend && uv run pytest tests/test_courses_integrity.py -v` after each chapter and confirm every starter fails cleanly and every reference solution passes.

## UI & Engineering Defaults

- **Visual Theme:** Soft matte charcoal (`#232428` base, `#202124` editor, `#26282e` cards/chrome, `#1b1c20` code blocks) with restrained (~5% area) Catppuccin pastel focal accents (`#8caaee` blue, `#a6d189` green, `#e5c890` yellow, `#e78284` red, `#81c8be` teal). Keep UI minimalist — no gamification/XP/streak bloat.
- **Typography:** `DM Sans` (400–800) + `JetBrains Mono` (400–600), spacious reading margins (`max-w-[66ch]`).
- **Verification:** Run `cd frontend && npm run lint && npx tsc --noEmit && npm run build` after frontend edits, and `cd backend && uv run pytest -v` after backend or course edits.
