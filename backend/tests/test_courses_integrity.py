from __future__ import annotations

import pytest

from app.config import COURSES_DIR
from app.course_loader import CourseLoader
from app.models import FileInput
from app.runner.grader import GraderEngine


def _collect_all_lessons():
    loader = CourseLoader(COURSES_DIR)
    items = []
    for track in loader.load_all_tracks():
        for chapter in track.chapters:
            for lesson in chapter.lessons:
                items.append((f"{track.id}/{lesson.id}", lesson))
    return items


@pytest.mark.parametrize("label,lesson", _collect_all_lessons(), ids=lambda x: x if isinstance(x, str) else "")
def test_course_lesson_starter_fails_and_solution_passes(label: str, lesson) -> None:
    grader = GraderEngine()
    lang = lesson.default_language

    starter_specs = lesson.starter_by_lang[lang]
    starter_inputs = [
        FileInput(path=f.path, content=f.content) for f in starter_specs if not f.readonly and not f.hidden
    ]
    starter_res = grader.grade(
        lesson,
        language=lang,
        submitted_files=starter_inputs,
        action="submit",
    )
    assert not starter_res.passed, f"[{label}] Starter code unexpectedly passed!"

    sol_specs = lesson.solution_by_lang[lang]
    assert sol_specs, f"[{label}] Missing reference solution for {lang}"
    sol_inputs = [
        FileInput(path=f.path, content=f.content) for f in sol_specs if not f.readonly and not f.hidden
    ]
    sol_res = grader.grade(
        lesson,
        language=lang,
        submitted_files=sol_inputs,
        action="submit",
    )
    assert sol_res.passed, (
        f"[{label}] Reference solution failed! verdict={sol_res.verdict}, "
        f"summary={sol_res.summary}, compile_error={sol_res.compile_error}, "
        f"cases={[(c.name, c.verdict, c.output) for c in sol_res.cases if not c.passed]}"
    )
