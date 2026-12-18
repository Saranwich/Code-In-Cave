from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class LanguageProfile:
    id: str
    label: str
    monaco_language: str
    default_filename: str
    default_template: str
    compile_cmd: list[str] | None = None
    run_cmd: list[str] = ()  # type: ignore[assignment]
    test_cmd: list[str] | None = None
    needs_go_mod: bool = False


LANGUAGES: dict[str, LanguageProfile] = {
    "go": LanguageProfile(
        id="go",
        label="Go",
        monaco_language="go",
        default_filename="main.go",
        default_template=(
            'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("hello")\n}\n'
        ),
        compile_cmd=["go", "build", "-o", "app_bin", "."],
        run_cmd=["./app_bin"],
        test_cmd=["go", "test", "-json", "-v", "./..."],
        needs_go_mod=True,
    ),
    "python": LanguageProfile(
        id="python",
        label="Python",
        monaco_language="python",
        default_filename="main.py",
        default_template=(
            "import sys\n\ndef solve() -> None:\n    data = sys.stdin.read().strip()\n    print(data)\n\n"
            'if __name__ == "__main__":\n    solve()\n'
        ),
        compile_cmd=None,
        run_cmd=["python3", "main.py"],
        test_cmd=["python3", "-m", "pytest", "-v"],
    ),
    "cpp": LanguageProfile(
        id="cpp",
        label="C++",
        monaco_language="cpp",
        default_filename="main.cpp",
        default_template=(
            "#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n"
            "    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n\n"
            "    return 0;\n}\n"
        ),
        compile_cmd=["g++", "-std=c++20", "-O2", "-pipe", "main.cpp", "-o", "app_bin"],
        run_cmd=["./app_bin"],
        test_cmd=None,
    ),
    "rust": LanguageProfile(
        id="rust",
        label="Rust",
        monaco_language="rust",
        default_filename="main.rs",
        default_template=(
            "use std::io::{self, Read};\n\nfn main() {\n"
            "    let mut input = String::new();\n"
            "    io::stdin().read_to_string(&mut input).unwrap();\n}\n"
        ),
        compile_cmd=["rustc", "-O", "main.rs", "-o", "app_bin"],
        run_cmd=["./app_bin"],
        test_cmd=["cargo", "test"],
    ),
    "javascript": LanguageProfile(
        id="javascript",
        label="JavaScript",
        monaco_language="javascript",
        default_filename="main.js",
        default_template=(
            'const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim();\n'
            "console.log(input);\n"
        ),
        compile_cmd=None,
        run_cmd=["node", "main.js"],
        test_cmd=["node", "--test"],
    ),
    "typescript": LanguageProfile(
        id="typescript",
        label="TypeScript",
        monaco_language="typescript",
        default_filename="main.ts",
        default_template=(
            'import fs from "fs";\nconst input = fs.readFileSync(0, "utf8").trim();\n'
            "console.log(input);\n"
        ),
        compile_cmd=None,
        run_cmd=["node", "--experimental-strip-types", "main.ts"],
        test_cmd=["node", "--experimental-strip-types", "--test"],
    ),
    "sql": LanguageProfile(
        id="sql",
        label="SQL",
        monaco_language="sql",
        default_filename="solution.sql",
        default_template="-- Write your SQL query here\nSELECT 1;\n",
        compile_cmd=None,
        run_cmd=[],
        test_cmd=None,
    ),
    "shell": LanguageProfile(
        id="shell",
        label="Shell",
        monaco_language="shell",
        default_filename="script.sh",
        default_template="#!/usr/bin/env bash\nset -euo pipefail\n",
        compile_cmd=None,
        run_cmd=["bash", "script.sh"],
        test_cmd=None,
    ),
}


def get_language(lang_id: str) -> LanguageProfile:
    key = lang_id.strip().lower()
    if key not in LANGUAGES:
        raise ValueError(f"Unsupported language: {lang_id}")
    return LANGUAGES[key]
