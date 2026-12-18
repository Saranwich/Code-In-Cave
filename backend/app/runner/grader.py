from __future__ import annotations

import json
import re
import tempfile
from pathlib import Path
from typing import Literal

from app.course_loader import LoadedLesson
from app.models import FileInput, GradeResponse, IOTestCase, TestCaseResult, Verdict
from app.runner.base import Executor
from app.runner.languages import LanguageProfile, get_language
from app.runner.local import LocalSubprocessExecutor, safe_write_files


def _normalize_output(text: str) -> str:
    lines = [line.rstrip() for line in text.replace("\r\n", "\n").split("\n")]
    while lines and lines[-1] == "":
        lines.pop()
    return "\n".join(lines)


class GraderEngine:
    """Unified grader supporting test (unit/harness), io (CP/algorithm), and custom modes."""

    def __init__(self, executor: Executor | None = None) -> None:
        self.executor: Executor = executor or LocalSubprocessExecutor()

    def grade(
        self,
        lesson: LoadedLesson,
        *,
        language: str,
        submitted_files: list[FileInput],
        action: Literal["run", "submit"],
        custom_stdin: str | None = None,
    ) -> GradeResponse:
        lang = language.strip().lower()
        if lang not in lesson.languages:
            raise ValueError(
                f"Language '{lang}' is not enabled for lesson '{lesson.id}' (allowed: {lesson.languages})"
            )

        profile = get_language(lang)
        workspace_files = self._merge_workspace_files(lesson, lang, submitted_files)

        with tempfile.TemporaryDirectory(prefix="cp_run_") as tmp_dir:
            cwd = Path(tmp_dir)
            safe_write_files(cwd, workspace_files)
            if profile.needs_go_mod and "go.mod" not in workspace_files:
                safe_write_files(cwd, {"go.mod": "module lesson\n\ngo 1.22\n"})

            mode = lesson.grader.mode
            if mode == "test":
                return self._grade_test_mode(lesson, profile, cwd, workspace_files, action)
            if mode == "io":
                return self._grade_io_mode(lesson, profile, cwd, action, custom_stdin)
            return self._grade_custom_mode(lesson, cwd, action)

    @staticmethod
    def _merge_workspace_files(
        lesson: LoadedLesson,
        lang: str,
        submitted_files: list[FileInput],
    ) -> dict[str, str]:
        """Merges starter files, user edits (only for editable paths), and hidden test files."""
        starter_specs = lesson.starter_by_lang.get(lang, [])
        readonly_paths = {sp.path for sp in starter_specs if sp.readonly or sp.hidden}

        files: dict[str, str] = {sp.path: sp.content for sp in starter_specs}
        for user_file in submitted_files:
            if user_file.path in readonly_paths:
                continue
            files[user_file.path] = user_file.content

        for hidden_file in lesson.hidden_test_files:
            files[hidden_file.path] = hidden_file.content

        return files

    # ------------------------------------------------------------------
    # TEST MODE (Boot.dev style: go test, pytest, cargo test, node --test)
    # ------------------------------------------------------------------
    def _grade_test_mode(
        self,
        lesson: LoadedLesson,
        profile: LanguageProfile,
        cwd: Path,
        workspace_files: dict[str, str],
        action: Literal["run", "submit"],
    ) -> GradeResponse:
        timeout = lesson.grader.timeout_sec

        # On "run", execute main entrypoint if present so users can inspect print/fmt output.
        if action == "run":
            if lesson.grader.run_command:
                res = self.executor.run(lesson.grader.run_command, cwd, timeout_sec=timeout)
                return self._simple_run_response(res, mode="test")
            if profile.id == "go" and self._has_go_main(workspace_files):
                res = self.executor.run(["go", "run", "."], cwd, timeout_sec=timeout)
                return self._simple_run_response(res, mode="test")
            if profile.id != "go" and profile.run_cmd and profile.default_filename in workspace_files:
                if profile.compile_cmd:
                    comp = self.executor.run(profile.compile_cmd, cwd, timeout_sec=timeout)
                    if comp.exit_code != 0:
                        return GradeResponse(
                            passed=False,
                            verdict="CE",
                            mode="test",
                            action="run",
                            summary="Compilation failed",
                            duration_ms=comp.duration_ms,
                            compile_error=(comp.stderr or comp.stdout).strip(),
                        )
                res = self.executor.run(profile.run_cmd, cwd, timeout_sec=timeout)
                return self._simple_run_response(res, mode="test")
            # Fallback for pure library/test lessons: run tests without marking solved

        # Test execution (Submit, or Run fallback when no main entrypoint exists)
        if lesson.grader.test_command:
            cmd = list(lesson.grader.test_command)
        elif profile.id == "go":
            cmd = ["go", "test", "-json", "-v", *lesson.grader.flags, "./..."]
        elif profile.test_cmd:
            cmd = [*profile.test_cmd, *lesson.grader.flags]
        else:
            raise ValueError(f"No test command configured for language '{profile.id}'")

        res = self.executor.run(cmd, cwd, timeout_sec=timeout)
        if res.timed_out:
            return GradeResponse(
                passed=False,
                verdict="TLE",
                mode="test",
                action=action,
                summary=f"Timed out after {timeout:.1f}s",
                duration_ms=res.duration_ms,
                stdout=res.stdout,
                stderr=res.stderr,
            )

        if profile.id == "go" and "-json" in cmd:
            return self._parse_go_test_json(res, action)

        return self._parse_generic_test_output(res, action)

    @staticmethod
    def _has_go_main(workspace_files: dict[str, str]) -> bool:
        for path, content in workspace_files.items():
            if path.endswith(".go") and not path.endswith("_test.go") and "/" not in path:
                if re.search(r"\bpackage\s+main\b", content) and re.search(
                    r"\bfunc\s+main\s*\(", content
                ):
                    return True
        return False

    @staticmethod
    def _simple_run_response(res, mode: Literal["test", "io", "custom"]) -> GradeResponse:
        if res.timed_out:
            return GradeResponse(
                passed=False,
                verdict="TLE",
                mode=mode,
                action="run",
                summary="Execution timed out",
                duration_ms=res.duration_ms,
                stdout=res.stdout,
                stderr=res.stderr,
            )
        passed = res.exit_code == 0
        return GradeResponse(
            passed=passed,
            verdict="PASS" if passed else "RE",
            mode=mode,
            action="run",
            summary="Program exited cleanly" if passed else f"Exited with code {res.exit_code}",
            duration_ms=res.duration_ms,
            stdout=res.stdout,
            stderr=res.stderr,
        )

    @staticmethod
    def _parse_go_test_json(res, action: Literal["run", "submit"]) -> GradeResponse:
        test_outputs: dict[str, list[str]] = {}
        test_order: list[str] = []
        test_status: dict[str, str] = {}
        test_elapsed: dict[str, float] = {}
        build_errors: list[str] = []
        pkg_logs: list[str] = []
        race_detected = False

        for line in res.stdout.splitlines():
            stripped = line.strip()
            if not stripped:
                continue
            try:
                ev = json.loads(stripped)
            except json.JSONDecodeError:
                build_errors.append(line)
                continue

            act = ev.get("Action")
            test_name = ev.get("Test")
            out = ev.get("Output", "")

            if "WARNING: DATA RACE" in out:
                race_detected = True

            if act in ("build-output", "build-fail"):
                if out:
                    build_errors.append(out.rstrip("\n"))
                continue

            if test_name:
                if test_name not in test_outputs:
                    test_outputs[test_name] = []
                    test_order.append(test_name)
                if act == "output" and out:
                    # Skip noisy boilerplate RUN/PASS/FAIL lines from per-test output
                    if not re.match(r"^=== (RUN|PAUSE|CONT)\s|^--- (PASS|FAIL|SKIP):\s", out):
                        test_outputs[test_name].append(out)
                elif act in ("pass", "fail", "skip"):
                    test_status[test_name] = act
                    test_elapsed[test_name] = round(float(ev.get("Elapsed", 0.0)) * 1000.0, 2)
            elif act == "output" and out:
                pkg_logs.append(out)

        if res.stderr.strip():
            build_errors.append(res.stderr.strip())

        # If compilation failed before any test ran
        if res.exit_code != 0 and not test_order:
            err_msg = "\n".join(build_errors).strip() or "".join(pkg_logs).strip()
            return GradeResponse(
                passed=False,
                verdict="CE",
                mode="test",
                action=action,
                summary="Compilation failed",
                duration_ms=res.duration_ms,
                compile_error=err_msg,
                stderr=res.stderr,
            )

        # Build structured test cases (prefer leaf tests if subtests exist, otherwise all tests)
        cases: list[TestCaseResult] = []
        for name in test_order:
            status = test_status.get(name, "fail")
            passed_case = status in ("pass", "skip")
            cases.append(
                TestCaseResult(
                    name=name,
                    passed=passed_case,
                    verdict="PASS" if passed_case else "FAIL",
                    duration_ms=test_elapsed.get(name, 0.0),
                    output="".join(test_outputs.get(name, [])).strip(),
                )
            )

        passed_all = res.exit_code == 0 and not race_detected and all(c.passed for c in cases)
        passed_count = sum(1 for c in cases if c.passed)
        total_count = len(cases)

        if race_detected:
            summary = f"Data race detected! ({passed_count}/{total_count} tests passed)"
        elif passed_all:
            summary = f"All {total_count} test{'s' if total_count != 1 else ''} passed"
        else:
            summary = f"{passed_count}/{total_count} tests passed"

        return GradeResponse(
            passed=passed_all,
            verdict="PASS" if passed_all else "FAIL",
            mode="test",
            action=action,
            summary=summary,
            duration_ms=res.duration_ms,
            stdout="".join(pkg_logs),
            stderr="\n".join(build_errors).strip(),
            cases=cases,
        )

    @staticmethod
    def _parse_generic_test_output(res, action: Literal["run", "submit"]) -> GradeResponse:
        passed = res.exit_code == 0
        cases: list[TestCaseResult] = []

        # Lightweight pytest -v parser if output matches pytest lines
        for line in res.stdout.splitlines():
            m = re.match(r"^(\S+::\S+)\s+(PASSED|FAILED|ERROR)\b", line.strip())
            if m:
                c_pass = m.group(2) == "PASSED"
                cases.append(
                    TestCaseResult(
                        name=m.group(1),
                        passed=c_pass,
                        verdict="PASS" if c_pass else "FAIL",
                    )
                )

        if cases:
            passed_count = sum(1 for c in cases if c.passed)
            summary = (
                f"All {len(cases)} tests passed"
                if passed
                else f"{passed_count}/{len(cases)} tests passed"
            )
        else:
            summary = "All tests passed" if passed else "Tests failed"

        return GradeResponse(
            passed=passed,
            verdict="PASS" if passed else "FAIL",
            mode="test",
            action=action,
            summary=summary,
            duration_ms=res.duration_ms,
            stdout=res.stdout,
            stderr=res.stderr,
            cases=cases,
        )

    # ------------------------------------------------------------------
    # IO MODE (Algorithm / Competitive Programming stdin -> stdout Judge)
    # ------------------------------------------------------------------
    def _grade_io_mode(
        self,
        lesson: LoadedLesson,
        profile: LanguageProfile,
        cwd: Path,
        action: Literal["run", "submit"],
        custom_stdin: str | None,
    ) -> GradeResponse:
        timeout = lesson.grader.timeout_sec

        # Compile once if compiled language
        if profile.compile_cmd:
            comp = self.executor.run(profile.compile_cmd, cwd, timeout_sec=max(timeout, 15.0))
            if comp.timed_out:
                return GradeResponse(
                    passed=False,
                    verdict="CE",
                    mode="io",
                    action=action,
                    summary="Compilation timed out",
                    duration_ms=comp.duration_ms,
                    compile_error="Compilation timed out",
                )
            if comp.exit_code != 0:
                return GradeResponse(
                    passed=False,
                    verdict="CE",
                    mode="io",
                    action=action,
                    summary="Compilation error",
                    duration_ms=comp.duration_ms,
                    compile_error=(comp.stderr or comp.stdout).strip(),
                )

        run_cmd = lesson.grader.run_command or list(profile.run_cmd)

        # Custom stdin playground on Run
        if action == "run" and custom_stdin is not None:
            res = self.executor.run(run_cmd, cwd, stdin=custom_stdin, timeout_sec=timeout)
            if res.timed_out:
                return GradeResponse(
                    passed=False,
                    verdict="TLE",
                    mode="io",
                    action="run",
                    summary=f"Time Limit Exceeded ({timeout:.1f}s)",
                    duration_ms=res.duration_ms,
                    stdout=res.stdout,
                    stderr=res.stderr,
                )
            if res.exit_code != 0:
                return GradeResponse(
                    passed=False,
                    verdict="RE",
                    mode="io",
                    action="run",
                    summary=f"Runtime Error (exit code {res.exit_code})",
                    duration_ms=res.duration_ms,
                    stdout=res.stdout,
                    stderr=res.stderr,
                )
            return GradeResponse(
                passed=True,
                verdict="PASS",
                mode="io",
                action="run",
                summary=f"Ran with custom input in {res.duration_ms:.0f} ms",
                duration_ms=res.duration_ms,
                stdout=res.stdout,
                stderr=res.stderr,
            )

        all_cases: list[IOTestCase] = lesson.grader.cases
        if action == "run":
            target_cases = [c for c in all_cases if not c.hidden] or all_cases
        else:
            target_cases = all_cases

        results: list[TestCaseResult] = []
        total_ms = 0.0
        first_fail_verdict: Verdict | None = None

        for tc in target_cases:
            res = self.executor.run(run_cmd, cwd, stdin=tc.input, timeout_sec=timeout)
            total_ms += res.duration_ms

            if res.timed_out:
                verdict: Verdict = "TLE"
                passed_case = False
                output = f"Time Limit Exceeded ({timeout:.1f}s)"
            elif res.exit_code != 0:
                verdict = "RE"
                passed_case = False
                output = res.stderr.strip() or f"Exited with code {res.exit_code}"
            elif _normalize_output(res.stdout) == _normalize_output(tc.expected_output):
                verdict = "AC"
                passed_case = True
                output = ""
            else:
                verdict = "WA"
                passed_case = False
                output = "Output mismatch"

            if not passed_case and first_fail_verdict is None:
                first_fail_verdict = verdict

            results.append(
                TestCaseResult(
                    name=tc.name,
                    passed=passed_case,
                    verdict=verdict,
                    duration_ms=res.duration_ms,
                    hidden=tc.hidden,
                    input=tc.input,
                    expected=tc.expected_output,
                    actual=res.stdout,
                    output=output,
                )
            )

        passed_count = sum(1 for r in results if r.passed)
        total_count = len(results)
        passed_all = total_count > 0 and passed_count == total_count
        overall_verdict: Verdict = "AC" if passed_all else (first_fail_verdict or "WA")

        if passed_all:
            summary = f"Accepted — {passed_count}/{total_count} cases passed"
        else:
            summary = f"{overall_verdict} — {passed_count}/{total_count} cases passed"

        return GradeResponse(
            passed=passed_all,
            verdict=overall_verdict,
            mode="io",
            action=action,
            summary=summary,
            duration_ms=round(total_ms, 2),
            cases=results,
        )

    # ------------------------------------------------------------------
    # CUSTOM MODE (Escape hatch for SQL, CLI, System Design scripts, etc.)
    # ------------------------------------------------------------------
    def _grade_custom_mode(
        self,
        lesson: LoadedLesson,
        cwd: Path,
        action: Literal["run", "submit"],
    ) -> GradeResponse:
        cmd_str = lesson.grader.command
        if not cmd_str:
            raise ValueError(f"Custom grader lesson '{lesson.id}' is missing grader.command")

        timeout = lesson.grader.timeout_sec
        res = self.executor.run(["bash", "-lc", cmd_str], cwd, timeout_sec=timeout)

        if res.timed_out:
            return GradeResponse(
                passed=False,
                verdict="TLE",
                mode="custom",
                action=action,
                summary=f"Timed out after {timeout:.1f}s",
                duration_ms=res.duration_ms,
                stdout=res.stdout,
                stderr=res.stderr,
            )

        passed = res.exit_code == 0
        return GradeResponse(
            passed=passed,
            verdict="PASS" if passed else "FAIL",
            mode="custom",
            action=action,
            summary="Check passed" if passed else f"Check failed (exit code {res.exit_code})",
            duration_ms=res.duration_ms,
            stdout=res.stdout,
            stderr=res.stderr,
        )
