from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

GraderMode = Literal["test", "io", "custom"]
Difficulty = Literal["beginner", "easy", "medium", "hard"]
Verdict = Literal["AC", "WA", "TLE", "RE", "CE", "PASS", "FAIL"]


class FileSpec(BaseModel):
    path: str
    content: str = ""
    readonly: bool = False
    hidden: bool = False


class FileInput(BaseModel):
    path: str
    content: str


class IOTestCase(BaseModel):
    name: str
    input: str
    expected_output: str
    hidden: bool = False


class GraderConfig(BaseModel):
    mode: GraderMode = "test"
    timeout_sec: float = 10.0
    # test mode options
    flags: list[str] = Field(default_factory=list)
    run_command: list[str] | None = None
    test_command: list[str] | None = None
    # custom mode options
    command: str | None = None
    # io mode options (can also be loaded from tests/*.in & *.out)
    cases: list[IOTestCase] = Field(default_factory=list)


class LessonSummary(BaseModel):
    id: str
    slug: str
    title: str
    chapter_id: str
    chapter_title: str
    chapter_order: int
    order: int
    track_id: str
    track_title: str
    mode: GraderMode
    difficulty: Difficulty = "beginner"
    tags: list[str] = Field(default_factory=list)
    languages: list[str] = Field(default_factory=list)
    default_language: str
    solved: bool = False


class ChapterSummary(BaseModel):
    id: str
    title: str
    description: str = ""
    order: int
    lessons: list[LessonSummary] = Field(default_factory=list)


class TrackSummary(BaseModel):
    id: str
    title: str
    description: str = ""
    default_language: str = "go"
    tags: list[str] = Field(default_factory=list)
    total_lessons: int = 0
    solved_lessons: int = 0


class TrackDetail(TrackSummary):
    chapters: list[ChapterSummary] = Field(default_factory=list)


class LessonDetail(BaseModel):
    id: str
    slug: str
    title: str
    track_id: str
    track_title: str
    chapter_id: str
    chapter_title: str
    mode: GraderMode
    difficulty: Difficulty = "beginner"
    tags: list[str] = Field(default_factory=list)
    languages: list[str] = Field(default_factory=list)
    default_language: str
    markdown: str
    hints: list[str] = Field(default_factory=list)
    files_by_language: dict[str, list[FileSpec]] = Field(default_factory=dict)
    sample_cases: list[IOTestCase] = Field(default_factory=list)
    solved: bool = False
    prev_lesson_id: str | None = None
    next_lesson_id: str | None = None


class SolutionResponse(BaseModel):
    language: str
    files: list[FileSpec]


class SaveDraftRequest(BaseModel):
    language: str
    files: list[FileInput]


class GradeRequest(BaseModel):
    language: str
    files: list[FileInput]
    custom_stdin: str | None = None


class TestCaseResult(BaseModel):
    name: str
    passed: bool
    verdict: Verdict
    duration_ms: float = 0.0
    hidden: bool = False
    input: str | None = None
    expected: str | None = None
    actual: str | None = None
    output: str = ""


class GradeResponse(BaseModel):
    passed: bool
    verdict: Verdict
    mode: GraderMode
    action: Literal["run", "submit"]
    summary: str
    duration_ms: float = 0.0
    stdout: str = ""
    stderr: str = ""
    compile_error: str | None = None
    cases: list[TestCaseResult] = Field(default_factory=list)
    solved: bool = False
