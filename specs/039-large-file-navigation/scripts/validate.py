# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""039 交付静态复验：独立枚举/计数/NUL 历史，检查地图与来源；不执行产品。"""
import collections
import hashlib
import json
import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[1]
REPO = ROOT.parents[1]
BASE = "c8f42f664c8faf112195da96a0ffc2f297475315"
EXECUTION_BASE = "e7203685b6f933116be7a5f9f825b653c775f163"


def git(*args):
    return subprocess.check_output(["git", *args], cwd=REPO)


def load(name):
    return json.loads((ROOT / "evidence" / name).read_text())


inventory = load("inventory.json")
history = load("history.json")
selection = load("selection.json")
source = load("source-evidence.json")
rows = {r["path"]: r for r in inventory["rows"]}
paths = git("ls-tree", "-r", "--name-only", "-z", BASE).decode().rstrip("\0").split("\0")
assert len(paths) == inventory["tracked"] == 6988
assert len(rows) == len(inventory["rows"]) == sum(inventory["counts"].values()) == 3507
assert inventory["baseline"] == history["baseline"] == BASE
assert inventory["tree"] == git("rev-parse", f"{BASE}^{{tree}}").decode().strip()

# 另写枚举条件而不导入 scan.py；正面用途分类另以固定证据样本复核。
extensions = set("rs ts tsx js jsx mjs cjs py sh bash zsh swift go ps1 c h hpp cpp m mm java cs html css sql bicep nsh".split())
no_suffix = {".github/scripts/dmgbuild-settings", "scripts/dev/pr-evidence", "scripts/dev/sp-dev-app", "scripts/dev/sp-dev-cli", "scripts/dev/sp-update-src"}
expected = {p for p in paths if pathlib.PurePosixPath(p).suffix.lower().lstrip(".") in extensions or p in no_suffix}
assert expected == set(rows), (sorted(expected-set(rows)), sorted(set(rows)-expected))
# 复核所有排除路径而不执行它们；有执行位的 .gitignore 不是源码。
excluded_entries = []
for record in git("ls-tree", "-r", "-z", BASE).rstrip(b"\0").split(b"\0"):
    metadata, path = record.split(b"\t", 1)
    mode, kind, oid = metadata.decode().split()
    if path.decode() not in expected and kind == "blob":
        excluded_entries.append((path.decode(), mode, oid))
excluded_raw = subprocess.run(["git", "cat-file", "--batch"], cwd=REPO,
                              input="".join(f"{oid}\n" for _, _, oid in excluded_entries).encode(),
                              stdout=subprocess.PIPE, check=True).stdout
excluded_offset, excluded_executables = 0, []
for path, mode, oid in excluded_entries:
    end = excluded_raw.index(b"\n", excluded_offset)
    got_oid, kind, size = excluded_raw[excluded_offset:end].split()
    assert got_oid.decode() == oid and kind == b"blob"
    size = int(size)
    blob = excluded_raw[end+1:end+1+size]
    assert not blob.startswith(b"#!"), ("排除集合中发现需要审查的脚本", path)
    if mode == "100755":
        excluded_executables.append(path)
        assert path == "apps/screenpipe-app-tauri/src-tauri/.gitignore" or blob[:4] == bytes.fromhex("cffaedfe"), path
    excluded_offset = end+size+2
assert excluded_offset == len(excluded_raw)
assert len(excluded_executables) == 3
ordered = sorted(expected)
raw = subprocess.run(["git", "cat-file", "--batch"], cwd=REPO,
                     input="".join(f"{BASE}:{p}\n" for p in ordered).encode(),
                     stdout=subprocess.PIPE, check=True).stdout
blobs = {}
offset = 0
for path in ordered:
    end = raw.index(b"\n", offset)
    oid, kind, size = raw[offset:end].split()
    assert kind == b"blob" and oid.decode() == rows[path]["blob"]
    size = int(size)
    blob = raw[end+1:end+1+size]
    assert len(blob) == size and b"\0" not in blob
    blobs[path] = blob
    assert rows[path]["lines"] == len(blob.decode("utf-8").splitlines()), path
    assert rows[path]["error"] is None, path
    offset = end+size+2
assert offset == len(raw)
assert dict(collections.Counter(r["category"] for r in rows.values())) == inventory["counts"]
probes = {
    "apps/screenpipe-app-tauri/lib/utils/tauri.ts": "generated",
    "packages/sdk/index.js": "generated",
    "packages/sdk/index.d.ts": "generated",
    "packages/browser-extension/dist/worker.js": "generated",
    "packages/browser-extension/dist/options.html": "production",
    "apps/screenpipe-app-tauri/lib/i18n/generated-json.d.ts": "production",
    "apps/screenpipe-app-tauri/types/css-modules.d.ts": "production",
    "apps/screenpipe-app-tauri/lib/automation-pipe-evals.ts": "production",
    "apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts": "fixture-example",
    "crates/screenpipe-db/src/failpoint_vfs.rs": "test",
    "crates/screenpipe-a11y/src/platform/macos_click_attribution_e2e.rs": "test",
    "apps/screenpipe-app-tauri/src-tauri/livetext-stress/src/main.rs": "test",
    "crates/screenpipe-audio-eval/src/bin/eval_diarization.rs": "test",
    ".specify/scripts/bash/check-prerequisites.sh": "generated",
    "scripts/dev/sp-dev-app": "production",
    "vendor/cpal/src/platform/mod.rs": "vendor",
}
for path, category in probes.items():
    assert path in rows and rows[path]["category"] == category, (path, category)

# NUL 格式不经过 scan.py 的 C-quote/行式解析，比较全部路径而非只比较候选。
raw_history = git("log", "--no-merges", "--no-renames", "--numstat", "-z", "-n", "200", "--format=@@%H", BASE)
commits, touched, current = [], collections.Counter(), set()
for token in raw_history.decode().split("\0"):
    token = token.lstrip("\n")
    if not token:
        continue
    if re.fullmatch(r"@@[0-9a-f]{40}", token):
        touched.update(current)
        current = set()
        commits.append(token[2:])
    else:
        added, removed, path = token.split("\t", 2)
        assert added.isdigit() or added == "-"
        assert removed.isdigit() or removed == "-"
        current.add(path)
touched.update(current)
assert commits == history["commits"] and dict(touched) == history["counts"]
assert len(commits) == len(set(commits)) == 200

research = (ROOT / "research.md").read_text()
lightweight = research.split("## 完整 >800 生产轻量清单", 1)[1].split("## >800 独立测试单列", 1)[0]
candidate_paths = re.findall(r"^\| `([^`]+)` \|", lightweight, re.M)
candidates = {p for p, r in rows.items() if r["category"] == "production" and r["lines"] > 800}
assert set(candidate_paths) == candidates and len(candidate_paths) == len(candidates) == 240
assert lightweight.count("待调查；") == 220
for line in lightweight.splitlines():
    if not line.startswith("| `"):
        continue
    cells = [v.strip() for v in line.strip("|").split("|")]
    path = cells[0].strip("`")
    assert int(cells[2]) == rows[path]["lines"]
    assert int(cells[4]) == history["counts"].get(path, 0)
    test = rows[path]["tests"]
    if test["lines"] is not None:
        assert sum(b-a+1 for a, b in test["ranges"]) == test["lines"]
        assert all(1 <= a <= b <= rows[path]["lines"] for a, b in test["ranges"])
        assert not test["unknown_attributes"], path
        assert f"测试≈{test['lines']}" in cells[3]
    else:
        assert "未知" in cells[3]
tests = [r for r in rows.values() if r["category"] == "test"]
big_tests = research.split("## >800 独立测试单列", 1)[1].split("## 深入名单总览", 1)[0]
reported_tests = re.findall(r"^\| `([^`]+)` \| (\d+) \|$", big_tests, re.M)
assert dict((p, int(n)) for p, n in reported_tests) == {r["path"]: r["lines"] for r in tests if r["lines"] > 800}
assert len(reported_tests) == 55 and sum(r["lines"] for r in tests) == 305983
assert len(selection) == len({r["path"] for r in selection}) == 20
assert {r["id"] for r in selection} == {f"R{i:02}" for i in range(1, 21)}
assert all(r["path"] in candidates and r["reason"] and r["group"] for r in selection)
entries = re.findall(r"^### (R\d\d) — (.*?)(?=^### R\d\d |^## T|\Z)", research, re.M | re.S)
assert len(entries) == 20
for rid, body in entries:
    assert all(word in body for word in ("现状", "interface", "caller", "测试", "结构建议", "Deletion test", "未知")), rid
    assert "保持原样" in body or ">800例外" in body or "预计无>800" in body or "无预计>800" in body, rid
    assert "已定位未运行" in body, rid
assert len(re.findall(r"^\| (?:\d+ / S[123]|K) \| R\d\d \|", research, re.M)) == 20
assert len(re.findall(r"^\| B\d\d / R", research, re.M)) == 11

# 校验准确命令的重放结果；源文件哈希与源码行计数分别复核。
assert len(source) == 20
for record, item in zip(source, selection, strict=True):
    assert record["id"] == item["id"] and record["path"] == item["path"]
    assert record["source_sha256"] == hashlib.sha256(blobs[item["path"]]).hexdigest()
    assert record["lines"] == rows[item["path"]]["lines"]
    assert record["read_command"] == ["git", "show", f"{BASE}:{item['path']}"]
    result = subprocess.run(record["search_command"], cwd=REPO, capture_output=True)
    assert result.returncode == record["search_exit"] and result.stdout.decode().splitlines() == record["hits"]

# 现状引用按完整路径或当前 R 条目上下文解析；拟议路径没有伪造基线行号。
by_id = {r["id"]: r["path"] for r in selection}
references = 0
for name in ("evidence/review-notes.md", "evidence/method.md"):
    current_path = None
    for number, line in enumerate((ROOT / name).read_text().splitlines(), 1):
        heading = re.match(r"### (R\d\d)\b", line)
        if heading:
            current_path = by_id[heading[1]]
        for code in re.findall(r"`([^`\n]+)`", line):
            ref = re.fullmatch(r"([^:\s]*):([\d,–-]+)", code)
            if not ref:
                continue
            path, numbers = ref.groups()
            matches = [path] if path in paths else [current_path] if current_path and (not path or current_path.endswith("/"+path)) else [p for p in paths if path and p.endswith("/"+path)]
            assert len(matches) == 1, (name, number, code, matches)
            blob = blobs.get(matches[0])
            if blob is None:
                blob = git("show", f"{BASE}:{matches[0]}")
            for pair in numbers.split(","):
                ends = re.split("[–-]", pair)
                assert 1 <= int(ends[0]) <= int(ends[-1]) <= len(blob.decode().splitlines()), code
            references += 1
links = 0
table_rows = 0
for doc in ROOT.rglob("*.md"):
    fenced, columns = False, None
    for number, line in enumerate(doc.read_text().splitlines(), 1):
        if line.startswith("```"):
            fenced, columns = not fenced, None
            continue
        if fenced:
            continue
        if line.startswith("|"):
            count = len(re.split(r"(?<!\\)\|", line))-2
            assert columns is None or count == columns, (str(doc), number, columns, count)
            columns = count
            table_rows += 1
        else:
            columns = None
        for match in re.finditer(r"(?<!!)\[[^\]]*\]\(([^)]+)\)", line):
            target = match[1].split("#")[0]
            if target and not re.match(r"\w+://", target):
                assert (doc.parent / target).exists(), (str(doc), number, target)
                links += 1
    assert not fenced, doc
assert not re.search(r"TODO|TBD|SECRET_|PLACEHOLDER|NEXT_BATCH|PRIORITIES|:实际路径|'实际符号'", research)

changed = git("diff", "--name-only", EXECUTION_BASE, "--").decode().splitlines()
untracked = git("ls-files", "--others", "--exclude-standard").decode().splitlines()
ignored = git("ls-files", "--others", "--ignored", "--exclude-standard", "--", "specs/039-large-file-navigation/").decode().splitlines()
assert all(p.startswith("specs/039-large-file-navigation/") for p in changed+untracked+ignored)
assert not any(p.suffix.lower() in (".html", ".htm") for p in ROOT.rglob("*") if p.is_file())
assert git("branch", "--show-current").decode().strip() == "feature/large-file-navigation"
summary = {
    "baseline": BASE, "execution_base": EXECUTION_BASE, "result": "passed",
    "inventory_sha256": hashlib.sha256((ROOT / "evidence/inventory.json").read_bytes()).hexdigest(),
    "independent_source_paths_and_line_counts": len(rows), "tracked": len(paths),
    "classification_probes": len(probes), "excluded_shebang_audit": len(excluded_entries),
    "excluded_executables": excluded_executables, "production_candidates": len(candidates),
    "independent_tests": len(tests), "independent_test_lines": sum(r["lines"] for r in tests),
    "large_tests": len(reported_tests), "nul_history_commits": len(commits), "nul_history_paths": len(touched),
    "deep_entries": len(entries), "pending_candidates": 220, "source_reference_tokens": references,
    "replayed_symbol_queries": len(source), "symbols": sum(len(r["symbols"]) for r in source),
    "symbol_hits": sum(len(r["hits"]) for r in source), "relative_links": links, "markdown_table_rows": table_rows,
    "scope": "仅039规格目录；无产品变更、HTML或用户数据；产品检查未运行",
}
(ROOT / "evidence/validation.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2)+"\n")
print(json.dumps(summary, ensure_ascii=False, indent=2))
