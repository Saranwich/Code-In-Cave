from __future__ import annotations

from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import create_app
from app.runner.local import safe_write_files


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


@pytest.fixture()
def sample_courses(tmp_path: Path) -> Path:
    courses = tmp_path / "courses"

    # 1) Go test-mode track with normal lesson + -race lesson
    go_track = courses / "demo-go"
    _write(
        go_track / "track.yaml",
        "id: demo-go\ntitle: Demo Go\ndescription: Test Go track\ndefault_language: go\ntags: [go]\n",
    )
    _write(
        go_track / "01-basics" / "chapter.yaml",
        "id: basics\ntitle: Basics\norder: 1\n",
    )
    l1 = go_track / "01-basics" / "01-concat"
    _write(l1 / "lesson.md", "# Concat\nFix concat.")
    _write(
        l1 / "problem.yaml",
        """id: concat
title: Concat Strings
order: 1
difficulty: beginner
language: go
tags: [functions]
grader:
  mode: test
  timeout_sec: 15
files:
  - path: main.go
  - path: main_test.go
    readonly: true
""",
    )
    _write(
        l1 / "starter" / "main.go",
        'package main\n\nfunc concat(s1, s2 string) string {\n\treturn ""\n}\n',
    )
    _write(
        l1 / "starter" / "main_test.go",
        """package main

import "testing"

func TestConcat(t *testing.T) {
	if got := concat("hello ", "go"); got != "hello go" {
		t.Fatalf("got %q, want %q", got, "hello go")
	}
}
""",
    )
    _write(
        l1 / "solution" / "main.go",
        'package main\n\nfunc concat(s1, s2 string) string {\n\treturn s1 + s2\n}\n',
    )

    # Race detection lesson
    l2 = go_track / "01-basics" / "02-race"
    _write(l2 / "lesson.md", "# Race\nFix race.")
    _write(
        l2 / "problem.yaml",
        """id: race-counter
title: Safe Counter
order: 2
difficulty: medium
language: go
tags: [concurrency, mutex]
grader:
  mode: test
  timeout_sec: 15
  flags: ["-race"]
files:
  - path: main.go
  - path: main_test.go
    readonly: true
""",
    )
    _write(
        l2 / "starter" / "main.go",
        """package main

type Counter struct {
	n int
}

func (c *Counter) Inc() { c.n++ }
func (c *Counter) Value() int { return c.n }
""",
    )
    _write(
        l2 / "starter" / "main_test.go",
        """package main

import (
	"sync"
	"testing"
)

func TestCounterConcurrent(t *testing.T) {
	var c Counter
	var wg sync.WaitGroup
	for i := 0; i < 10; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := 0; j < 200; j++ {
				c.Inc()
			}
		}()
	}
	wg.Wait()
	if got := c.Value(); got != 2000 {
		t.Fatalf("got %d, want 2000", got)
	}
}
""",
    )
    _write(
        l2 / "solution" / "main.go",
        """package main

import "sync"

type Counter struct {
	mu sync.Mutex
	n  int
}

func (c *Counter) Inc() {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.n++
}

func (c *Counter) Value() int {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.n
}
""",
    )

    # 2) Multi-language IO mode + custom mode track
    algo = courses / "demo-algo"
    _write(
        algo / "track.yaml",
        "id: demo-algo\ntitle: Demo Algo\ndefault_language: python\ntags: [algorithms]\n",
    )
    _write(algo / "01-io" / "chapter.yaml", "id: io\ntitle: IO\norder: 1\n")

    a1 = algo / "01-io" / "01-sum"
    _write(a1 / "lesson.md", "# A + B\nRead two integers and print sum.")
    _write(
        a1 / "problem.yaml",
        """id: a-plus-b
title: A + B
order: 1
difficulty: easy
languages: [python, cpp, go]
default_language: python
tags: [math]
grader:
  mode: io
  timeout_sec: 1.5
""",
    )
    _write(a1 / "tests" / "sample" / "01.in", "2 3\n")
    _write(a1 / "tests" / "sample" / "01.out", "5\n")
    _write(a1 / "tests" / "hidden" / "01.in", "100 250\n")
    _write(a1 / "tests" / "hidden" / "01.out", "350\n")

    # 3) Custom mode lesson
    c1 = algo / "01-io" / "02-custom"
    _write(c1 / "lesson.md", "# Custom Check\nWrite hello in answer.txt")
    _write(
        c1 / "problem.yaml",
        """id: custom-hello
title: Custom Check
order: 2
difficulty: easy
language: shell
tags: [cli]
grader:
  mode: custom
  timeout_sec: 5
  command: 'test "$(cat answer.txt)" = "hello"'
files:
  - path: answer.txt
""",
    )
    _write(c1 / "starter" / "answer.txt", "wrong")

    return courses


def test_path_traversal_blocked(tmp_path: Path) -> None:
    with pytest.raises(ValueError):
        safe_write_files(tmp_path, {"../escape.txt": "bad"})
    with pytest.raises(ValueError):
        safe_write_files(tmp_path, {"/etc/passwd": "bad"})


def test_go_test_mode_and_draft_persistence(sample_courses: Path, tmp_path: Path) -> None:
    app = create_app(courses_dir=sample_courses, state_db_path=tmp_path / "state.db")
    client = TestClient(app)

    # Starter fails
    lesson = client.get("/api/lessons/demo-go/concat").json()
    assert lesson["solved"] is False
    starter_files = lesson["files_by_language"]["go"]
    assert len(starter_files) == 2
    assert starter_files[1]["readonly"] is True

    res_fail = client.post(
        "/api/lessons/demo-go/concat/submit",
        json={"language": "go", "files": [{"path": "main.go", "content": starter_files[0]["content"]}]},
    ).json()
    assert res_fail["passed"] is False
    assert res_fail["verdict"] == "FAIL"
    assert res_fail["solved"] is False

    # Save draft & verify reload
    draft_code = 'package main\n\nfunc concat(s1, s2 string) string {\n\treturn s1 + s2\n}\n'
    client.put(
        "/api/lessons/demo-go/concat/drafts",
        json={"language": "go", "files": [{"path": "main.go", "content": draft_code}]},
    )
    reloaded = client.get("/api/lessons/demo-go/concat").json()
    assert reloaded["files_by_language"]["go"][0]["content"] == draft_code

    # Submit valid solution -> PASS + Solved
    res_pass = client.post(
        "/api/lessons/demo-go/concat/submit",
        json={"language": "go", "files": [{"path": "main.go", "content": draft_code}]},
    ).json()
    assert res_pass["passed"] is True
    assert res_pass["verdict"] == "PASS"
    assert res_pass["solved"] is True
    assert res_pass["cases"][0]["name"] == "TestConcat"

    # Reset draft -> reverts to starter
    client.delete("/api/lessons/demo-go/concat/drafts?language=go")
    after_reset = client.get("/api/lessons/demo-go/concat").json()
    assert after_reset["files_by_language"]["go"][0]["content"] == starter_files[0]["content"]


def test_go_race_flag_detects_race_and_passes_mutex(sample_courses: Path, tmp_path: Path) -> None:
    app = create_app(courses_dir=sample_courses, state_db_path=tmp_path / "state.db")
    client = TestClient(app)

    lesson = client.get("/api/lessons/demo-go/race-counter").json()
    starter_main = lesson["files_by_language"]["go"][0]["content"]
    fail_res = client.post(
        "/api/lessons/demo-go/race-counter/submit",
        json={"language": "go", "files": [{"path": "main.go", "content": starter_main}]},
    ).json()
    assert fail_res["passed"] is False

    sol = client.get("/api/lessons/demo-go/race-counter/solution").json()
    pass_res = client.post(
        "/api/lessons/demo-go/race-counter/submit",
        json={
            "language": "go",
            "files": [{"path": f["path"], "content": f["content"]} for f in sol["files"]],
        },
    ).json()
    assert pass_res["passed"] is True


def test_io_mode_multi_lang_verdicts_and_tle(sample_courses: Path, tmp_path: Path) -> None:
    app = create_app(courses_dir=sample_courses, state_db_path=tmp_path / "state.db")
    client = TestClient(app)

    # Python AC on Submit (both sample and hidden)
    py_ac = "a, b = map(int, input().split())\nprint(a + b)\n"
    res_ac = client.post(
        "/api/lessons/demo-algo/a-plus-b/submit",
        json={"language": "python", "files": [{"path": "main.py", "content": py_ac}]},
    ).json()
    assert res_ac["passed"] is True
    assert res_ac["verdict"] == "AC"
    assert len(res_ac["cases"]) == 2

    # Custom stdin on Run
    res_custom = client.post(
        "/api/lessons/demo-algo/a-plus-b/run",
        json={
            "language": "python",
            "files": [{"path": "main.py", "content": py_ac}],
            "custom_stdin": "40 2\n",
        },
    ).json()
    assert res_custom["passed"] is True
    assert res_custom["stdout"].strip() == "42"

    # Python WA exposes failing hidden case input/expected/actual for learning
    py_wa = "print(5)\n"
    res_wa = client.post(
        "/api/lessons/demo-algo/a-plus-b/submit",
        json={"language": "python", "files": [{"path": "main.py", "content": py_wa}]},
    ).json()
    assert res_wa["passed"] is False
    assert res_wa["verdict"] == "WA"
    assert res_wa["cases"][1]["expected"].strip() == "350"
    assert res_wa["cases"][1]["actual"].strip() == "5"

    # TLE check (infinite loop killed cleanly)
    py_tle = "while True:\n    pass\n"
    res_tle = client.post(
        "/api/lessons/demo-algo/a-plus-b/run",
        json={
            "language": "python",
            "files": [{"path": "main.py", "content": py_tle}],
            "custom_stdin": "1 2\n",
        },
    ).json()
    assert res_tle["passed"] is False
    assert res_tle["verdict"] == "TLE"

    # C++ AC on same problem (multi-language switch)
    cpp_ac = (
        "#include <iostream>\nusing namespace std;\n"
        "int main(){ long long a,b; if(cin>>a>>b) cout<<a+b<<'\\n'; }\n"
    )
    res_cpp = client.post(
        "/api/lessons/demo-algo/a-plus-b/submit",
        json={"language": "cpp", "files": [{"path": "main.cpp", "content": cpp_ac}]},
    ).json()
    assert res_cpp["passed"] is True
    assert res_cpp["verdict"] == "AC"


def test_custom_mode_and_practice_filtering(sample_courses: Path, tmp_path: Path) -> None:
    app = create_app(courses_dir=sample_courses, state_db_path=tmp_path / "state.db")
    client = TestClient(app)

    fail = client.post(
        "/api/lessons/demo-algo/custom-hello/submit",
        json={"language": "shell", "files": [{"path": "answer.txt", "content": "nope"}]},
    ).json()
    assert fail["passed"] is False
    assert fail["verdict"] == "FAIL"

    ok = client.post(
        "/api/lessons/demo-algo/custom-hello/submit",
        json={"language": "shell", "files": [{"path": "answer.txt", "content": "hello"}]},
    ).json()
    assert ok["passed"] is True
    assert ok["solved"] is True

    solved_list = client.get("/api/problems?status=solved").json()
    assert [p["id"] for p in solved_list] == ["custom-hello"]

    cli_list = client.get("/api/problems?tag=cli").json()
    assert len(cli_list) == 1
