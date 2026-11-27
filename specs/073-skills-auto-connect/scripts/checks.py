#!/usr/bin/env python3
"""073 局部合同：静态切片、全文核验与原生测试日志审计。"""

import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
APP = ROOT / "apps/screenpipe-app-tauri"
SOURCE = APP / "src-tauri/src/skills.rs"
CHILD = APP / "src-tauri/src/skills/auto_connect.rs"
BASE = "8eff42d59ea516ece3050c13b1508f34141fa453"
BRANCH = "feature/refactor-073-skills-auto-connect"
SOURCE_BLOB = "fa518a9534d3fcf86b51afe838c9d7328fbf7a0a"
STABLE_BIN = Path.home() / ".rustup/toolchains/stable-aarch64-apple-darwin/bin"
ORT_LIB = Path(
    "/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/"
    "612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4"
)
MANIFEST = ROOT / "specs/073-skills-auto-connect/evidence/manifest.json"
NAMES = ROOT / "specs/073-skills-auto-connect/evidence/names.json"

IMPORT_END = 17  # 第 18 行（0-based 17）是原集合 import
PARENT_IMPORTS = [
    "use std::collections::HashSet;\n",
    "use std::path::{Component, Path, PathBuf};\n",
    "use std::time::Duration;\n",
    "\n",
    "use serde::{Deserialize, Serialize};\n",
    "use specta::Type;\n",
    "use tracing::{info, warn};\n",
    "\n",
    "pub(crate) mod auto_connect;\n",
    "\n",
    "pub use auto_connect::connect_detected_ai_tools_in_background;\n",
    "pub(crate) use auto_connect::{\n",
    "    ai_tool_auto_connect_opt_out_dir, set_ai_tool_auto_connect_opt_out_in,\n",
    "};\n",
    "\n",
]
CHILD_IMPORTS = [
    "use std::collections::BTreeSet;\n",
    "use std::path::{Path, PathBuf};\n",
    "use std::time::Duration;\n",
    "\n",
    "use once_cell::sync::Lazy;\n",
    "use tracing::{info, warn};\n",
]
CHILD_DOC = "//! AI 工具自动连接：启动对账、opt-out 持久化与后台重试。\n"


def sha(text):
    return hashlib.sha256(text.encode()).hexdigest()


def read(path):
    return path.read_text(encoding="utf-8")


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()


def unique_line(lines, needle):
    hits = [i for i, line in enumerate(lines) if line == needle]
    assert len(hits) == 1, (needle, hits)
    return hits[0]


def test_names(text):
    return re.findall(r"^    (?:async )?fn ([a-z0-9_]+)\(\) \{$", text, re.M)


def blocks(source=None):
    text = read(SOURCE) if source is None else source
    lines = text.splitlines(keepends=True)

    prod_start = unique_line(
        lines, "pub(crate) const AI_TOOL_CHECK_INTERVAL: Duration = Duration::from_secs(60);\n"
    )
    reserved = unique_line(
        lines, "/// Baseline skills screenpipe writes itself on every session. Importing a skill\n"
    )
    prod = lines[prod_start:reserved]
    assert prod[-1] == "\n", prod[-1]
    prod = prod[:-1]
    assert prod[-1] == "}\n", prod[-1]

    poll = unique_line(
        lines, "    async fn ai_tool_poll_connects_later_installs_and_honors_disconnect() {\n"
    )
    assert lines[poll - 1] == "    #[tokio::test]\n"
    test_start = poll - 1
    skill_key = unique_line(lines, "    fn skill_key_normalizes() {\n")
    assert lines[skill_key - 1] == "    #[test]\n"
    moved = lines[test_start:skill_key - 1]
    assert moved[-1] == "\n", moved[-1]
    moved = moved[:-1]
    assert moved[-1] == "    }\n", moved[-1]

    return text, lines, prod_start, reserved, prod, test_start, skill_key, moved


def expected():
    text, lines, prod_start, reserved, prod, test_start, skill_key, moved = blocks()
    assert lines[IMPORT_END] == "use std::collections::{BTreeSet, HashSet};\n"
    assert lines[IMPORT_END + 4] == "use once_cell::sync::Lazy;\n"

    parent = lines[:IMPORT_END] + PARENT_IMPORTS + lines[reserved:]
    parent_text = "".join(parent)
    p_poll = unique_line(parent, "    async fn ai_tool_poll_connects_later_installs_and_honors_disconnect() {\n")
    p_skill = unique_line(parent, "    fn skill_key_normalizes() {\n")
    parent_text = "".join(parent[:p_poll - 1] + parent[p_skill - 1:])

    child = (
        lines[:3]
        + ["\n", CHILD_DOC, "\n"]
        + CHILD_IMPORTS
        + ["\n"]
        + prod
        + ["\n", "#[cfg(test)]\n", "mod tests {\n", "    use super::*;\n", "\n"]
        + moved
        + ["}\n"]
    )
    child_text = "".join(child)
    return text, parent_text, child_text


def names():
    _, parent, child = expected()
    parent_names = test_names(parent)
    moved_names = test_names(child)
    assert len(parent_names) == 9, parent_names
    assert len(moved_names) == 5, moved_names
    return {
        "lib_moved": [
            {
                "name": name,
                "before": f"skills::tests::{name}",
                "after": f"skills::auto_connect::tests::{name}",
            }
            for name in moved_names
        ],
        "parent": [f"skills::tests::{name}" for name in parent_names],
    }


def fixed_files():
    paths = [
        path for path in git("ls-files", "apps/screenpipe-app-tauri/src-tauri/src").splitlines()
        if path not in {
            "apps/screenpipe-app-tauri/src-tauri/src/skills.rs",
            "apps/screenpipe-app-tauri/src-tauri/src/skills/auto_connect.rs",
        }
    ]
    paths += [
        "apps/screenpipe-app-tauri/package.json",
        "apps/screenpipe-app-tauri/src-tauri/Cargo.toml",
        "apps/screenpipe-app-tauri/src-tauri/Cargo.lock",
        "Cargo.lock",
    ]
    return {path: hashlib.sha256((ROOT / path).read_bytes()).hexdigest() for path in paths}


def self_check():
    text, parent, child = expected()
    assert git("hash-object", str(SOURCE)) == SOURCE_BLOB
    assert git("rev-parse", "--abbrev-ref", "HEAD") == BRANCH
    assert len(text.splitlines()) == 1387
    assert len(parent.splitlines()) == 963, len(parent.splitlines())
    assert len(child.splitlines()) == 447, len(child.splitlines())
    assert parent.count("mod auto_connect;") == 1
    assert "BTreeSet" not in parent
    assert "once_cell::sync::Lazy" not in parent
    assert parent.count("pub(crate) use auto_connect::{") == 1
    assert "skills::auto_connect::tests::" not in parent
    assert child.count("use std::collections::BTreeSet;") == 1
    assert child.count("use once_cell::sync::Lazy;") == 1
    assert child.count("#[cfg(test)]") == 1
    child_pub = [line for line in child.splitlines() if line.startswith("pub")]
    assert child_pub == [
        "pub(crate) const AI_TOOL_CHECK_INTERVAL: Duration = Duration::from_secs(60);",
        "pub(crate) fn ai_tool_auto_connect_opt_out_dir() -> PathBuf {",
        "pub(crate) fn set_ai_tool_auto_connect_opt_out_in(",
        "pub async fn set_ai_tool_auto_connect_opt_out(target: String, opt_out: bool) -> Result<(), String> {",
        "pub fn connect_detected_ai_tools_in_background(config: &screenpipe_engine::RecordingConfig) {",
    ], child_pub
    n = names()
    assert len(n["lib_moved"]) == 5 and len(n["parent"]) == 9
    assert all(item["before"] != item["after"] for item in n["lib_moved"])
    print("SELF-CHECK: reversible two targets/14 names/exact-output checks passed")


def freeze():
    if MANIFEST.exists():
        raise SystemExit("manifest 已存在，拒绝覆盖")
    text, parent, child = expected()
    manifest = {
        "base": BASE,
        "branch": BRANCH,
        "source_blob": SOURCE_BLOB,
        "before": text,
        "expected_parent": parent,
        "expected_child": child,
        "names": names(),
        "fixed": fixed_files(),
        "runner_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
    }
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=1) + "\n")
    NAMES.write_text(json.dumps(manifest["names"], ensure_ascii=False, indent=1) + "\n")
    print("FROZEN: auto-connect block, 5 moved tests and 14 exact names")


def verify():
    m = json.loads(read(MANIFEST))
    assert sha(read(Path(__file__))) == m["runner_sha256"], "runner 已改动"
    assert read(SOURCE) == m["expected_parent"], "父文件与冻结目标不一致"
    assert read(CHILD) == m["expected_child"], "子文件与冻结目标不一致"
    assert fixed_files() == m["fixed"], "固定文件漂移"
    print("VERIFIED: parent/child and fixed files")


def test_env():
    assert STABLE_BIN.is_dir(), STABLE_BIN
    env = dict(os.environ)
    env["PATH"] = str(STABLE_BIN) + ":" + env.get("PATH", "")
    env["CARGO_NET_OFFLINE"] = "true"
    assert ORT_LIB.is_dir(), ORT_LIB
    env["ORT_LIB_PATH"] = str(ORT_LIB)
    return env


def run_tests(log, after):
    command = ["bun", "run", "test:tauri", "skills::tests"]
    logs = []
    result = subprocess.run(command, cwd=APP, env=test_env(), text=True,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=3600)
    logs.append((command, result))
    if after:
        command = ["bun", "run", "test:tauri", "skills::auto_connect::tests"]
        result = subprocess.run(command, cwd=APP, env=test_env(), text=True,
                                stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=3600)
        logs.append((command, result))
    with open(log, "w", encoding="utf-8") as handle:
        for cmd, res in logs:
            handle.write("COMMAND: " + " ".join(cmd) + "\n")
            handle.write(res.stdout)
            handle.write(f"\nEXIT: {res.returncode}\n")
    for _, res in logs:
        assert res.returncode == 0, "原生测试失败"
    audit_text(Path(log).read_text(), after)
    recorded = json.loads(read(NAMES))
    total = len(recorded["lib_moved"]) + len(recorded["parent"])
    print(f"RESULT: {total} exact tests passed across {len(logs)} run(s); 0 failed; 0 ignored.")


def audit_text(text, after):
    recorded = json.loads(read(NAMES))
    if after:
        expected_names = [item["after"] for item in recorded["lib_moved"]] + recorded["parent"]
        expected_counts = ["5", "9"]
    else:
        expected_names = [item["before"] for item in recorded["lib_moved"]] + recorded["parent"]
        expected_counts = ["14"]

    lines = text.splitlines()
    found = []
    counts = []
    for index, line in enumerate(lines):
        match = re.match(r"^running (\d+) tests?$", line)
        if not match:
            continue
        count = int(match.group(1))
        segment = []
        for following in lines[index + 1:]:
            if following.startswith("test result:"):
                summary = re.match(
                    r"^test result: ok\. (\d+) passed; 0 failed; 0 ignored", following
                )
                assert summary, following
                assert int(summary.group(1)) == count, (count, following)
                break
            if following.startswith("test "):
                segment.append(following)
        if count > 0:
            counts.append(str(count))
            found.extend(
                name for name in re.findall(r"^test (\S+) \.\.\. ok$", "\n".join(segment), re.M)
            )
    assert sorted(found) == sorted(expected_names), (sorted(found), sorted(expected_names))
    assert sorted(counts) == expected_counts, counts
    assert "FAILED" not in text


def audit_log(log):
    text = read(Path(log))
    after = "skills::auto_connect::tests" in text
    audit_text(text, after)
    print(f"AUDITED: {'after 9+5' if after else 'before 14'} exact successful tests")


def main():
    if len(sys.argv) < 2:
        raise SystemExit("usage: checks.py self-check|freeze|verify|before LOG|after LOG|audit-log LOG")
    action = sys.argv[1]
    if action == "self-check":
        self_check()
    elif action == "freeze":
        self_check()
        freeze()
    elif action == "verify":
        verify()
    elif action in {"before", "after"}:
        if action == "before":
            self_check()
            NAMES.parent.mkdir(parents=True, exist_ok=True)
            NAMES.write_text(json.dumps(names(), ensure_ascii=False, indent=1) + "\n")
        else:
            verify()
        run_tests(Path(sys.argv[2]), action == "after")
        print("VERIFIED:", action)
    elif action == "audit-log":
        audit_log(sys.argv[2])
    else:
        raise SystemExit(action)


if __name__ == "__main__":
    main()