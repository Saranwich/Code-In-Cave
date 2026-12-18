from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import yaml

from app.models import (
    ChapterSummary,
    Difficulty,
    FileSpec,
    GraderConfig,
    IOTestCase,
    LessonDetail,
    LessonSummary,
    TrackDetail,
    TrackSummary,
)
from app.runner.languages import get_language


@dataclass
class LoadedLesson:
    id: str
    slug: str
    title: str
    order: int
    track_id: str
    track_title: str
    chapter_id: str
    chapter_title: str
    chapter_order: int
    difficulty: Difficulty
    tags: list[str]
    languages: list[str]
    default_language: str
    markdown: str
    hints: list[str]
    grader: GraderConfig
    starter_by_lang: dict[str, list[FileSpec]] = field(default_factory=dict)
    solution_by_lang: dict[str, list[FileSpec]] = field(default_factory=dict)
    hidden_test_files: list[FileSpec] = field(default_factory=list)


@dataclass
class LoadedChapter:
    id: str
    title: str
    description: str
    order: int
    lessons: list[LoadedLesson] = field(default_factory=list)


@dataclass
class LoadedTrack:
    id: str
    title: str
    description: str
    default_language: str
    tags: list[str]
    chapters: list[LoadedChapter] = field(default_factory=list)
    lessons_by_id: dict[str, LoadedLesson] = field(default_factory=dict)
    ordered_lesson_ids: list[str] = field(default_factory=list)


def _read_yaml(path: Path) -> dict[str, Any]:
    raw = yaml.safe_load(path.read_text(encoding="utf-8"))
    return raw if isinstance(raw, dict) else {}


def _validate_rel_path(rel_path: str) -> str:
    cleaned = rel_path.strip().replace("\\", "/")
    if not cleaned or cleaned.startswith("/") or ".." in cleaned.split("/"):
        raise ValueError(f"Unsafe relative path in course pack: {rel_path!r}")
    return cleaned


def _collect_dir_files(directory: Path) -> dict[str, str]:
    if not directory.exists() or not directory.is_dir():
        return {}
    result: dict[str, str] = {}
    for file_path in sorted(directory.rglob("*")):
        if file_path.is_file() and not file_path.name.startswith("."):
            rel = file_path.relative_to(directory).as_posix()
            result[rel] = file_path.read_text(encoding="utf-8")
    return result


def _load_io_cases_from_dir(tests_dir: Path) -> list[IOTestCase]:
    cases: list[IOTestCase] = []
    if not tests_dir.exists():
        return cases

    for folder_name, is_hidden in (("sample", False), ("hidden", True)):
        sub = tests_dir / folder_name
        if not sub.exists() or not sub.is_dir():
            continue
        for in_file in sorted(sub.glob("*.in")):
            out_file = in_file.with_suffix(".out")
            if not out_file.exists():
                continue
            cases.append(
                IOTestCase(
                    name=f"{folder_name}/{in_file.stem}",
                    input=in_file.read_text(encoding="utf-8"),
                    expected_output=out_file.read_text(encoding="utf-8"),
                    hidden=is_hidden,
                )
            )
    return cases


def _build_file_specs(
    raw_files: dict[str, str],
    meta_entries: list[dict[str, Any]],
) -> list[FileSpec]:
    specs: list[FileSpec] = []
    seen: set[str] = set()

    for entry in meta_entries:
        rel = _validate_rel_path(str(entry["path"]))
        content = entry.get("content")
        if content is None:
            content = raw_files.get(rel, "")
        specs.append(
            FileSpec(
                path=rel,
                content=str(content),
                readonly=bool(entry.get("readonly", False)),
                hidden=bool(entry.get("hidden", False)),
            )
        )
        seen.add(rel)

    for rel, content in raw_files.items():
        if rel not in seen:
            specs.append(FileSpec(path=rel, content=content, readonly=False, hidden=False))

    return specs


class CourseLoader:
    """Loads file-based course packs from disk (courses/<track>/...)."""

    def __init__(self, courses_dir: Path) -> None:
        self.courses_dir = courses_dir

    def load_all_tracks(self) -> list[LoadedTrack]:
        if not self.courses_dir.exists():
            return []

        tracks: list[LoadedTrack] = []
        for track_dir in sorted(self.courses_dir.iterdir()):
            if not track_dir.is_dir() or track_dir.name.startswith("."):
                continue
            track_yaml = track_dir / "track.yaml"
            if not track_yaml.exists():
                continue
            tracks.append(self._load_track(track_dir))
        return tracks

    def get_track(self, track_id: str) -> LoadedTrack | None:
        for track in self.load_all_tracks():
            if track.id == track_id:
                return track
        return None

    def get_lesson(self, track_id: str, lesson_id: str) -> tuple[LoadedTrack, LoadedLesson] | None:
        track = self.get_track(track_id)
        if track is None:
            return None
        lesson = track.lessons_by_id.get(lesson_id)
        if lesson is None:
            return None
        return track, lesson

    def _load_track(self, track_dir: Path) -> LoadedTrack:
        meta = _read_yaml(track_dir / "track.yaml")
        track_id = str(meta.get("id") or track_dir.name)
        title = str(meta.get("title") or track_id)
        description = str(meta.get("description") or "")
        default_language = str(meta.get("default_language") or "go")
        tags = [str(t) for t in meta.get("tags", [])]

        chapters: list[LoadedChapter] = []
        for idx, chapter_dir in enumerate(sorted(track_dir.iterdir()), start=1):
            if not chapter_dir.is_dir() or chapter_dir.name.startswith("."):
                continue
            chapter_yaml = chapter_dir / "chapter.yaml"
            if not chapter_yaml.exists():
                continue
            chapters.append(
                self._load_chapter(
                    chapter_dir=chapter_dir,
                    fallback_order=idx,
                    track_id=track_id,
                    track_title=title,
                    track_default_lang=default_language,
                )
            )

        chapters.sort(key=lambda c: (c.order, c.id))

        lessons_by_id: dict[str, LoadedLesson] = {}
        ordered_ids: list[str] = []
        for chapter in chapters:
            for lesson in chapter.lessons:
                lessons_by_id[lesson.id] = lesson
                ordered_ids.append(lesson.id)

        return LoadedTrack(
            id=track_id,
            title=title,
            description=description,
            default_language=default_language,
            tags=tags,
            chapters=chapters,
            lessons_by_id=lessons_by_id,
            ordered_lesson_ids=ordered_ids,
        )

    def _load_chapter(
        self,
        *,
        chapter_dir: Path,
        fallback_order: int,
        track_id: str,
        track_title: str,
        track_default_lang: str,
    ) -> LoadedChapter:
        meta = _read_yaml(chapter_dir / "chapter.yaml")
        chapter_id = str(meta.get("id") or chapter_dir.name)
        title = str(meta.get("title") or chapter_id)
        description = str(meta.get("description") or "")
        order = int(meta.get("order") or fallback_order)

        lessons: list[LoadedLesson] = []
        for idx, lesson_dir in enumerate(sorted(chapter_dir.iterdir()), start=1):
            if not lesson_dir.is_dir() or lesson_dir.name.startswith("."):
                continue
            problem_yaml = lesson_dir / "problem.yaml"
            if not problem_yaml.exists():
                continue
            lessons.append(
                self._load_lesson(
                    lesson_dir=lesson_dir,
                    fallback_order=idx,
                    track_id=track_id,
                    track_title=track_title,
                    track_default_lang=track_default_lang,
                    chapter_id=chapter_id,
                    chapter_title=title,
                    chapter_order=order,
                )
            )

        lessons.sort(key=lambda l: (l.order, l.id))
        return LoadedChapter(
            id=chapter_id,
            title=title,
            description=description,
            order=order,
            lessons=lessons,
        )

    def _load_lesson(
        self,
        *,
        lesson_dir: Path,
        fallback_order: int,
        track_id: str,
        track_title: str,
        track_default_lang: str,
        chapter_id: str,
        chapter_title: str,
        chapter_order: int,
    ) -> LoadedLesson:
        meta = _read_yaml(lesson_dir / "problem.yaml")
        slug = lesson_dir.name
        lesson_id = str(meta.get("id") or f"{chapter_id}-{slug}")
        title = str(meta.get("title") or slug)
        order = int(meta.get("order") or fallback_order)
        difficulty: Difficulty = meta.get("difficulty", "beginner")
        tags = [str(t) for t in meta.get("tags", [])]
        hints = [str(h) for h in meta.get("hints", [])]

        # Language binding: fixed single `language` or multi-language `languages`
        if "languages" in meta and meta["languages"]:
            languages = [str(lang).lower() for lang in meta["languages"]]
            default_language = str(meta.get("default_language") or languages[0]).lower()
        else:
            single = str(meta.get("language") or track_default_lang).lower()
            languages = [single]
            default_language = single

        lesson_md_path = lesson_dir / "lesson.md"
        markdown = lesson_md_path.read_text(encoding="utf-8") if lesson_md_path.exists() else ""

        # Grader config
        raw_grader = dict(meta.get("grader") or {})
        mode = raw_grader.get("mode") or meta.get("mode") or "test"
        raw_grader["mode"] = mode

        inline_cases = [
            IOTestCase(
                name=str(c.get("name") or f"case-{i}"),
                input=str(c.get("input", "")),
                expected_output=str(c.get("expected_output", "")),
                hidden=bool(c.get("hidden", False)),
            )
            for i, c in enumerate(raw_grader.get("cases", []), start=1)
        ]
        disk_cases = _load_io_cases_from_dir(lesson_dir / "tests") if mode == "io" else []
        raw_grader["cases"] = inline_cases + disk_cases
        grader = GraderConfig(**raw_grader)

        # Files per language
        meta_files = list(meta.get("files") or [])
        starter_root = lesson_dir / "starter"
        solution_root = lesson_dir / "solution"

        starter_by_lang: dict[str, list[FileSpec]] = {}
        solution_by_lang: dict[str, list[FileSpec]] = {}

        is_multi_lang = len(languages) > 1
        for lang in languages:
            lang_starter_dir = starter_root / lang if (starter_root / lang).is_dir() else starter_root
            if is_multi_lang and not (starter_root / lang).is_dir():
                raw_starter: dict[str, str] = {}
            else:
                raw_starter = _collect_dir_files(lang_starter_dir)

            if raw_starter or meta_files:
                specs = _build_file_specs(raw_starter, meta_files)
            else:
                profile = get_language(lang)
                specs = [
                    FileSpec(
                        path=profile.default_filename,
                        content=profile.default_template,
                        readonly=False,
                        hidden=False,
                    )
                ]
            starter_by_lang[lang] = specs

            # Reference solution files
            lang_sol_dir = solution_root / lang if (solution_root / lang).is_dir() else solution_root
            if is_multi_lang and not (solution_root / lang).is_dir():
                raw_sol: dict[str, str] = {}
            else:
                raw_sol = _collect_dir_files(lang_sol_dir)

            if raw_sol:
                # Merge solution overrides on top of starter (preserves read-only tests & go.mod)
                merged_sol: list[FileSpec] = []
                seen_sol: set[str] = set()
                for sp in specs:
                    merged_sol.append(
                        FileSpec(
                            path=sp.path,
                            content=raw_sol.get(sp.path, sp.content),
                            readonly=sp.readonly,
                            hidden=sp.hidden,
                        )
                    )
                    seen_sol.add(sp.path)
                for rel, content in raw_sol.items():
                    if rel not in seen_sol:
                        merged_sol.append(FileSpec(path=rel, content=content, readonly=False, hidden=False))
                solution_by_lang[lang] = merged_sol
            else:
                solution_by_lang[lang] = []

        # Hidden test files (for test/custom mode)
        hidden_test_files: list[FileSpec] = []
        if mode in ("test", "custom"):
            raw_hidden = _collect_dir_files(lesson_dir / "tests")
            for rel, content in raw_hidden.items():
                hidden_test_files.append(
                    FileSpec(path=rel, content=content, readonly=True, hidden=True)
                )

        return LoadedLesson(
            id=lesson_id,
            slug=slug,
            title=title,
            order=order,
            track_id=track_id,
            track_title=track_title,
            chapter_id=chapter_id,
            chapter_title=chapter_title,
            chapter_order=chapter_order,
            difficulty=difficulty,
            tags=tags,
            languages=languages,
            default_language=default_language,
            markdown=markdown,
            hints=hints,
            grader=grader,
            starter_by_lang=starter_by_lang,
            solution_by_lang=solution_by_lang,
            hidden_test_files=hidden_test_files,
        )


def to_lesson_summary(lesson: LoadedLesson, solved_set: set[tuple[str, str]]) -> LessonSummary:
    return LessonSummary(
        id=lesson.id,
        slug=lesson.slug,
        title=lesson.title,
        chapter_id=lesson.chapter_id,
        chapter_title=lesson.chapter_title,
        chapter_order=lesson.chapter_order,
        order=lesson.order,
        track_id=lesson.track_id,
        track_title=lesson.track_title,
        mode=lesson.grader.mode,
        difficulty=lesson.difficulty,
        tags=lesson.tags,
        languages=lesson.languages,
        default_language=lesson.default_language,
        solved=(lesson.track_id, lesson.id) in solved_set,
    )


def to_track_summary(track: LoadedTrack, solved_set: set[tuple[str, str]]) -> TrackSummary:
    total = len(track.ordered_lesson_ids)
    solved = sum(1 for lid in track.ordered_lesson_ids if (track.id, lid) in solved_set)
    return TrackSummary(
        id=track.id,
        title=track.title,
        description=track.description,
        default_language=track.default_language,
        tags=track.tags,
        total_lessons=total,
        solved_lessons=solved,
    )


def to_track_detail(track: LoadedTrack, solved_set: set[tuple[str, str]]) -> TrackDetail:
    summary = to_track_summary(track, solved_set)
    chapters = [
        ChapterSummary(
            id=ch.id,
            title=ch.title,
            description=ch.description,
            order=ch.order,
            lessons=[to_lesson_summary(lesson, solved_set) for lesson in ch.lessons],
        )
        for ch in track.chapters
    ]
    return TrackDetail(**summary.model_dump(), chapters=chapters)


def to_lesson_detail(
    track: LoadedTrack,
    lesson: LoadedLesson,
    *,
    solved: bool,
    drafts: dict[str, dict[str, str]],
) -> LessonDetail:
    idx = track.ordered_lesson_ids.index(lesson.id)
    prev_id = track.ordered_lesson_ids[idx - 1] if idx > 0 else None
    next_id = track.ordered_lesson_ids[idx + 1] if idx + 1 < len(track.ordered_lesson_ids) else None

    files_by_lang: dict[str, list[FileSpec]] = {}
    for lang, starter_files in lesson.starter_by_lang.items():
        lang_drafts = drafts.get(lang, {})
        visible_files: list[FileSpec] = []
        for sp in starter_files:
            if sp.hidden:
                continue
            content = sp.content if sp.readonly else lang_drafts.get(sp.path, sp.content)
            visible_files.append(
                FileSpec(
                    path=sp.path,
                    content=content,
                    readonly=sp.readonly,
                    hidden=False,
                )
            )
        files_by_lang[lang] = visible_files

    sample_cases = [c for c in lesson.grader.cases if not c.hidden]

    return LessonDetail(
        id=lesson.id,
        slug=lesson.slug,
        title=lesson.title,
        track_id=lesson.track_id,
        track_title=lesson.track_title,
        chapter_id=lesson.chapter_id,
        chapter_title=lesson.chapter_title,
        mode=lesson.grader.mode,
        difficulty=lesson.difficulty,
        tags=lesson.tags,
        languages=lesson.languages,
        default_language=lesson.default_language,
        markdown=lesson.markdown,
        hints=lesson.hints,
        files_by_language=files_by_lang,
        sample_cases=sample_cases,
        solved=solved,
        prev_lesson_id=prev_id,
        next_lesson_id=next_id,
    )
