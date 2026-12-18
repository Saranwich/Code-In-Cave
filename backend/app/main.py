from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import COURSES_DIR, PROJECT_ROOT, STATE_DB_PATH
from app.course_loader import (
    CourseLoader,
    to_lesson_detail,
    to_lesson_summary,
    to_track_detail,
    to_track_summary,
)
from app.models import (
    GradeRequest,
    GradeResponse,
    LessonDetail,
    LessonSummary,
    SaveDraftRequest,
    SolutionResponse,
    TrackDetail,
    TrackSummary,
)
from app.runner.grader import GraderEngine
from app.runner.languages import LANGUAGES
from app.state_store import StateStore


def create_app(
    *,
    courses_dir: Path | None = None,
    state_db_path: Path | None = None,
) -> FastAPI:
    app = FastAPI(title="Coding Practice Platform API", version="0.1.0")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:4173",
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    loader = CourseLoader(courses_dir or COURSES_DIR)
    store = StateStore(state_db_path or STATE_DB_PATH)
    grader = GraderEngine()

    @app.get("/api/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/api/languages")
    def list_languages() -> list[dict[str, str]]:
        return [
            {
                "id": lang.id,
                "label": lang.label,
                "monaco_language": lang.monaco_language,
            }
            for lang in LANGUAGES.values()
        ]

    @app.get("/api/tracks", response_model=list[TrackSummary])
    def list_tracks() -> list[TrackSummary]:
        solved_set = store.get_solved_set()
        return [to_track_summary(t, solved_set) for t in loader.load_all_tracks()]

    @app.get("/api/tracks/{track_id}", response_model=TrackDetail)
    def get_track(track_id: str) -> TrackDetail:
        track = loader.get_track(track_id)
        if track is None:
            raise HTTPException(status_code=404, detail=f"Track '{track_id}' not found")
        solved_set = store.get_solved_set(track_id)
        return to_track_detail(track, solved_set)

    @app.get("/api/problems", response_model=list[LessonSummary])
    def list_problems(
        q: str | None = Query(default=None),
        track: str | None = Query(default=None),
        tag: str | None = Query(default=None),
        difficulty: str | None = Query(default=None),
        mode: str | None = Query(default=None),
        status: str | None = Query(default=None),
    ) -> list[LessonSummary]:
        solved_set = store.get_solved_set()
        items: list[LessonSummary] = []
        q_lower = q.strip().lower() if q else None
        tag_lower = tag.strip().lower() if tag else None

        for loaded_track in loader.load_all_tracks():
            if track and loaded_track.id != track:
                continue
            for chapter in loaded_track.chapters:
                for lesson in chapter.lessons:
                    summary = to_lesson_summary(lesson, solved_set)
                    if difficulty and summary.difficulty != difficulty:
                        continue
                    if mode and summary.mode != mode:
                        continue
                    if status == "solved" and not summary.solved:
                        continue
                    if status == "unsolved" and summary.solved:
                        continue
                    if tag_lower and not any(t.lower() == tag_lower for t in summary.tags):
                        continue
                    if q_lower:
                        haystack = " ".join(
                            [summary.title, summary.chapter_title, summary.track_title, *summary.tags]
                        ).lower()
                        if q_lower not in haystack:
                            continue
                    items.append(summary)
        return items

    @app.get("/api/lessons/{track_id}/{lesson_id}", response_model=LessonDetail)
    def get_lesson(track_id: str, lesson_id: str) -> LessonDetail:
        found = loader.get_lesson(track_id, lesson_id)
        if found is None:
            raise HTTPException(status_code=404, detail="Lesson not found")
        track, lesson = found
        solved = store.is_solved(track_id, lesson_id)
        drafts = store.get_drafts(track_id, lesson_id)
        return to_lesson_detail(track, lesson, solved=solved, drafts=drafts)

    @app.get("/api/lessons/{track_id}/{lesson_id}/solution", response_model=SolutionResponse)
    def get_solution(track_id: str, lesson_id: str, language: str | None = None) -> SolutionResponse:
        found = loader.get_lesson(track_id, lesson_id)
        if found is None:
            raise HTTPException(status_code=404, detail="Lesson not found")
        _, lesson = found
        lang = (language or lesson.default_language).lower()
        sol_files = lesson.solution_by_lang.get(lang)
        if not sol_files:
            raise HTTPException(status_code=404, detail="Solution not available for this language")
        visible = [f for f in sol_files if not f.hidden]
        return SolutionResponse(language=lang, files=visible)

    @app.put("/api/lessons/{track_id}/{lesson_id}/drafts")
    def save_drafts(track_id: str, lesson_id: str, body: SaveDraftRequest) -> dict[str, str]:
        found = loader.get_lesson(track_id, lesson_id)
        if found is None:
            raise HTTPException(status_code=404, detail="Lesson not found")
        store.save_drafts(
            track_id,
            lesson_id,
            body.language.lower(),
            [(f.path, f.content) for f in body.files],
        )
        return {"status": "saved"}

    @app.delete("/api/lessons/{track_id}/{lesson_id}/drafts")
    def reset_drafts(track_id: str, lesson_id: str, language: str | None = None) -> dict[str, str]:
        found = loader.get_lesson(track_id, lesson_id)
        if found is None:
            raise HTTPException(status_code=404, detail="Lesson not found")
        store.delete_drafts(track_id, lesson_id, language.lower() if language else None)
        return {"status": "reset"}

    @app.post("/api/lessons/{track_id}/{lesson_id}/run", response_model=GradeResponse)
    def run_lesson(track_id: str, lesson_id: str, body: GradeRequest) -> GradeResponse:
        found = loader.get_lesson(track_id, lesson_id)
        if found is None:
            raise HTTPException(status_code=404, detail="Lesson not found")
        _, lesson = found
        try:
            result = grader.grade(
                lesson,
                language=body.language,
                submitted_files=body.files,
                action="run",
                custom_stdin=body.custom_stdin,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        result.solved = store.is_solved(track_id, lesson_id)
        return result

    @app.post("/api/lessons/{track_id}/{lesson_id}/submit", response_model=GradeResponse)
    def submit_lesson(track_id: str, lesson_id: str, body: GradeRequest) -> GradeResponse:
        found = loader.get_lesson(track_id, lesson_id)
        if found is None:
            raise HTTPException(status_code=404, detail="Lesson not found")
        _, lesson = found
        try:
            result = grader.grade(
                lesson,
                language=body.language,
                submitted_files=body.files,
                action="submit",
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

        if result.passed:
            store.mark_solved(track_id, lesson_id, True)
        result.solved = store.is_solved(track_id, lesson_id)
        return result

    # Serve built frontend if dist exists (single-command production mode with SPA fallback)
    frontend_dist = PROJECT_ROOT / "frontend" / "dist"
    if frontend_dist.exists():
        from fastapi.responses import FileResponse

        assets_dir = frontend_dist / "assets"
        if assets_dir.exists():
            app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

        @app.get("/{full_path:path}", include_in_schema=False)
        def serve_spa(full_path: str) -> FileResponse:
            candidate = (frontend_dist / full_path).resolve()
            if full_path and candidate.is_file() and frontend_dist.resolve() in candidate.parents:
                return FileResponse(candidate)
            return FileResponse(frontend_dist / "index.html")

    return app


app = create_app()
