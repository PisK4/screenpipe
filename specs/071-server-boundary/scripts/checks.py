#!/usr/bin/env python3
"""071 局部合同：静态切片、全文核验与原生测试日志审计。"""

import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
APP = ROOT / "apps/screenpipe-app-tauri"
SOURCE = APP / "src-tauri/src/server.rs"
CHILD = APP / "src-tauri/src/server/boundary.rs"
BASE = "9d42e0dc2966cb5279a2bebea8ccf02c85a47606"
BRANCH = "feature/refactor-071-server-boundary"
SOURCE_BLOB = "fab8b901dbb7369c1a8d9f35615dd59f2afdd36c"
STABLE_BIN = Path.home() / ".rustup/toolchains/stable-aarch64-apple-darwin/bin"
ORT_LIB = Path(
    "/Users/pis/Library/Caches/ort.pyke.io/dfbin/aarch64-apple-darwin/"
    "612739f75438dc0a075461e1fb454226b4a1eb175e60a7271ba966bbbb972cd4"
)
MANIFEST = ROOT / "specs/071-server-boundary/evidence/manifest.json"
NAMES = ROOT / "specs/071-server-boundary/evidence/names.json"

PROD_START = (
    "/// Loopback hostnames the control server treats as first-party. A `127.0.0.1`\n"
)
RUN_START = (
    "pub async fn run_server(app_handle: tauri::AppHandle, port: u16, "
    "reserved_listener: Option<std::net::TcpListener>) {\n"
)
ORIGIN_FN = "    fn origin(v: &str) -> HeaderValue {\n"
PURE_FN = "    fn accepts_local_origins() {\n"
APP_ICON_FN = "    fn app_icon_accepts_real_app_names() {\n"
GUARDED_ROUTER = "    fn guarded_router() -> Router {\n"
MAC_CALL = "        let app = with_control_server_boundary(\n"
MAC_NEW_CALL = "        let app = super::boundary::with_control_server_boundary(\n"
WINDOWS_ONLY = "focus_handoff_is_case_insensitive_on_windows"

PARENT_TEST_IMPORTS_NEW = [
    "    use super::{\n",
    "        focus_handoff_matches_current_exe, is_valid_app_icon_name, remember_app_icon_miss,\n",
    "        APP_ICON_MISS_CAP, MAX_APP_ICON_NAME_CHARS, install_state_response,\n",
    "    };\n",
    "    use axum::{\n",
    "        body::Body,\n",
    "        http::{Request, StatusCode},\n",
    "        Router,\n",
    "    };\n",
    "    use http::header::HOST;\n",
    "    use std::path::Path;\n",
    "    use tower::ServiceExt;\n",
]
CHILD_DOC = "//! 控制服务器的 Origin/Host 安全边界与 CORS 层序。\n"
CHILD_IMPORTS = [
    "use axum::response::IntoResponse;\n",
    "use axum::{\n",
    "    http::{Method, StatusCode},\n",
    "    Router,\n",
    "};\n",
    "use http::header::{HeaderValue, HOST, ORIGIN};\n",
    "use tower_http::cors::{Any, CorsLayer};\n",
]
CHILD_TEST_IMPORTS = [
    "    use super::{\n",
    "        is_allowed_browser_extension_origin, is_allowed_local_host, is_allowed_local_origin,\n",
    "        with_control_server_boundary,\n",
    "    };\n",
    "    use axum::{\n",
    "        body::Body,\n",
    "        http::{Method, Request, StatusCode},\n",
    "        routing::post,\n",
    "        Router,\n",
    "    };\n",
    "    use http::header::{HeaderValue, ACCESS_CONTROL_REQUEST_METHOD, HOST, ORIGIN};\n",
    "    use tower::ServiceExt;\n",
]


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


def pieces():
    text = read(SOURCE)
    lines = text.splitlines(keepends=True)

    prod_start = unique_line(lines, PROD_START)
    run_start = unique_line(lines, RUN_START)
    prod = lines[prod_start:run_start]
    while prod and prod[-1] == "\n":
        prod = prod[:-1]
    assert prod[-1] == "}\n", prod[-1]

    origin_start = unique_line(lines, ORIGIN_FN)
    origin = lines[origin_start:origin_start + 3]
    assert origin[-1] == "    }\n", origin[-1]

    pure_fn = unique_line(lines, PURE_FN)
    assert lines[pure_fn - 1] == "    #[test]\n"
    pure_start = pure_fn - 1
    app_icon = unique_line(lines, APP_ICON_FN)
    assert lines[app_icon - 1] == "    #[test]\n"
    pure = lines[pure_start:app_icon - 1]
    assert pure[-1] == "\n", pure[-1]
    pure = pure[:-1]

    guarded = unique_line(lines, GUARDED_ROUTER)
    assert lines[guarded - 1] == "\n", lines[guarded - 1]
    assert lines[-1] == "}\n", lines[-1]
    chunk_b = lines[guarded:-1]
    assert chunk_b[-1] == "    }\n", chunk_b[-1]

    return text, lines, prod_start, run_start, prod, origin_start, origin, pure_start, pure, guarded, chunk_b, app_icon


def expected():
    text, lines, prod_start, run_start, prod, origin_start, origin, pure_start, pure, guarded, chunk_b, app_icon = pieces()
    boundary_fn = "fn with_control_server_boundary<S>(app: Router<S>) -> Router<S>\n"
    assert prod.count(boundary_fn) == 1, prod
    prod = [
        "pub(super) " + line if line == boundary_fn else line for line in prod
    ]

    assert lines[10] == "    http::{Method, StatusCode},\n", lines[10]
    assert lines[13] == (
        "use http::header::{HeaderValue, CONTENT_TYPE, HOST, ORIGIN};\n"
    ), lines[13]
    assert lines[20] == "use tower_http::cors::{Any, CorsLayer};\n", lines[20]

    parent = list(lines)
    del parent[guarded - 1:-1]
    mac = unique_line(parent, MAC_CALL)
    parent[mac] = MAC_NEW_CALL
    del parent[pure_start:app_icon - 1]
    del parent[origin_start:origin_start + 4]
    parent[991:1006] = PARENT_TEST_IMPORTS_NEW
    del parent[prod_start:run_start]
    parent = parent[:23] + [
        "\n",
        "mod boundary;\n",
        "use boundary::with_control_server_boundary;\n",
    ] + parent[23:]
    del parent[20]
    parent[10] = "    http::StatusCode,\n"
    parent[13] = "use http::header::{HeaderValue, CONTENT_TYPE};\n"

    child = (
        lines[:3]
        + ["\n", CHILD_DOC, "\n"]
        + CHILD_IMPORTS
        + ["\n"]
        + prod
        + ["\n", "#[cfg(test)]\n", "mod tests {\n"]
        + CHILD_TEST_IMPORTS
        + ["\n"]
        + origin
        + ["\n"]
        + pure
        + ["\n"]
        + chunk_b
        + ["}\n"]
    )
    return text, "".join(parent), "".join(child)


def names():
    _, parent, child = expected()
    moved = test_names(child)
    parent_names = test_names(parent)
    assert len(moved) == 11, moved
    assert len(parent_names) == 9, parent_names
    assert WINDOWS_ONLY in parent_names, parent_names
    return {
        "lib_moved": [
            {
                "name": name,
                "before": f"server::tests::{name}",
                "after": f"server::boundary::tests::{name}",
            }
            for name in moved
        ],
        "parent": [f"server::tests::{name}" for name in parent_names],
        "excluded_on_macos": [f"server::tests::{WINDOWS_ONLY}"],
    }


def fixed_files():
    paths = [
        path for path in git("ls-files", "apps/screenpipe-app-tauri/src-tauri/src").splitlines()
        if path not in {
            "apps/screenpipe-app-tauri/src-tauri/src/server.rs",
            "apps/screenpipe-app-tauri/src-tauri/src/server/boundary.rs",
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
    assert len(text.splitlines()) == 1379
    assert len(parent.splitlines()) == 1049, len(parent.splitlines())
    assert len(child.splitlines()) == 358, len(child.splitlines())
    assert parent.count("mod boundary;") == 1
    assert "with_control_server_boundary" in parent
    assert "fn with_control_server_boundary" not in parent
    assert "CorsLayer" not in parent
    assert "use http::header::{HeaderValue, CONTENT_TYPE};" in parent
    assert "server::boundary::tests::" not in parent
    assert child.count("pub(super) fn with_control_server_boundary<S>") == 1
    assert child.count("#[cfg(test)]") == 1
    child_pub = [line for line in child.splitlines() if line.startswith("pub")]
    assert child_pub == [
        "pub(super) fn with_control_server_boundary<S>(app: Router<S>) -> Router<S>"
    ], child_pub
    assert test_names(child).__len__() == 11
    assert test_names(parent).__len__() == 9
    n = names()
    assert len(n["lib_moved"]) == 11 and len(n["parent"]) == 9
    assert all(item["before"] != item["after"] for item in n["lib_moved"])
    print("SELF-CHECK: reversible two targets/20 names/exact-output checks passed")
    print("PARENT:", len(parent.splitlines()), "lines /", len(parent.encode()), "bytes")
    print("CHILD:", len(child.splitlines()), "lines /", len(child.encode()), "bytes")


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
    print("FROZEN: control boundary block, 11 moved tests and 20 names")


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
    command = ["bun", "run", "test:tauri", "server::tests"]
    logs = []
    result = subprocess.run(command, cwd=APP, env=test_env(), text=True,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=3600)
    logs.append((command, result))
    if after:
        command = ["bun", "run", "test:tauri", "server::boundary::tests"]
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
    excluded = set(recorded.get("excluded_on_macos", []))
    total = len(recorded["lib_moved"]) + len(
        [name for name in recorded["parent"] if name not in excluded]
    )
    print(f"RESULT: {total} exact tests passed across {len(logs)} run(s); 0 failed; 0 ignored.")


def audit_text(text, after):
    recorded = json.loads(read(NAMES))
    excluded = set(recorded.get("excluded_on_macos", []))
    runnable_parent = [name for name in recorded["parent"] if name not in excluded]
    if after:
        expected_names = [item["after"] for item in recorded["lib_moved"]] + runnable_parent
        expected_counts = ["11", "8"]
    else:
        expected_names = [item["before"] for item in recorded["lib_moved"]] + runnable_parent
        expected_counts = ["19"]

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
    after = "server::boundary::tests" in text
    audit_text(text, after)
    print(f"AUDITED: {'after 11+8' if after else 'before 19'} exact successful tests")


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