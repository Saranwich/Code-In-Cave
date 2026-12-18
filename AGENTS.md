# Code in Cave Workspace Instructions (`AGENTS.md`)

Code in Cave is a local-first, minimalist coding practice & grader workbench (`backend/` FastAPI + `frontend/` React/Monaco + `courses/` file-based course packs).

## Non-Negotiable Course Authoring Rules

Whenever creating, expanding, or revising any track, chapter, or lesson under `courses/`:

1. **Activate the `course-authoring` skill** at `.agents/skills/course-authoring/SKILL.md` and follow `COURSE_SPEC.md` before writing any lesson files.
2. **Never compress or rush a syllabus.** Do NOT merge multiple concepts into a single lesson to save time or reduce file count. Compression creates an *illusion of understanding* and destroys long-term retention.
3. **Strictly one concept per lesson.** Every lesson teaches and drills **one** atomic idea, mechanic, invariant, or edge case, then builds step-by-step on top of it.
4. **Align the atomic syllabus first.** Before generating lesson files for a new track or chapter, propose the granular lesson-by-lesson outline (showing the exact single concept each lesson teaches) and confirm pacing with the user (or build one chapter at a time when requested).
5. **Keep lesson prose tight and breathable.** Aim for 20–38 lines (~60–110 words before `## Assignment`) in teaching lessons — short paragraphs, 1–2 concise code snippets, zero textbook walls of text.
6. **Verify every lesson automatically.** Always run `cd backend && uv run pytest tests/test_courses_integrity.py -v` and confirm every starter fails cleanly and every reference solution passes.

## UI & Engineering Defaults

- **Visual Theme:** Soft matte charcoal (`#232428` base, `#202124` editor, `#26282e` cards/chrome, `#1b1c20` code blocks) with restrained (~5% area) Catppuccin pastel focal accents (`#8caaee` blue, `#a6d189` green, `#e5c890` yellow, `#e78284` red, `#81c8be` teal). Keep UI minimalist — no gamification/XP/streak bloat.
- **Typography:** `DM Sans` (400–800) + `JetBrains Mono` (400–600), spacious reading margins (`max-w-[66ch]`).
- **Verification:** Run `cd frontend && npm run lint && npx tsc --noEmit && npm run build` after frontend edits, and `cd backend && uv run pytest -v` after backend or course edits.
