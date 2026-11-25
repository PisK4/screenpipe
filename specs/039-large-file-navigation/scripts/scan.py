# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""039 固定基线一次性统计；只读 Git 对象，不导入或执行产品代码。"""

import argparse
import collections
import hashlib
import json
import pathlib
import re
import subprocess
import sys

BASE = "c8f42f664c8faf112195da96a0ffc2f297475315"
EXTENSIONS = set(".rs .ts .tsx .js .jsx .mjs .cjs .py .sh .bash .zsh .swift .go .ps1 .c .h .hpp .cpp .m .mm .java .cs .html .css .sql .bicep .nsh".split())
GENERATED = {
    "apps/screenpipe-app-tauri/lib/utils/tauri.ts": "文件头第5行 tauri-specta 生成声明",
    "apps/screenpipe-app-tauri/lib/generated/screenpipe-skills.ts": "文件头第1行生成声明；scripts/gen-skill-content.js",
    "packages/screenpipe-mcp/src/generated/bundled-skills.ts": "文件头第1行生成声明；scripts/gen-bundled-skills.mjs",
    "packages/sdk/index.js": "文件头第5行 NAPI-RS 生成声明",
    "packages/sdk/index.d.ts": "文件头第4行 NAPI-RS 生成声明",
    **{f"packages/browser-extension/dist/{name}.js": "package.json:6 指定 bun build 的三个输入及 dist 输出" for name in ("options", "popup", "worker")},
}
TEST_NAMES = re.compile(r"(?:\.(?:test|spec)\.|_test\.|^test[_-]|(?:^|_)tests?\.(?:rs|swift|c)$)")
TEST_OVERRIDES = {
    "apps/screenpipe-app-tauri/lib/i18n/test-utils.tsx": "导入 testing-library，仅供测试 render helper",
    ".github/scripts/linux/pipewire-context-smoke.c": "PipeWire smoke 验证程序",
    "scripts/eval-meeting-summary-retrieval.py": "离线 retrieval eval 入口",
    "scripts/eval-semantic-replay.sh": "semantic replay eval 入口",
    "crates/screenpipe-a11y/src/platform/macos_click_attribution_eval.rs": "macos.rs:3317-3319 cfg(test) 引入；文件头100例评分 harness",
    "crates/screenpipe-a11y/src/platform/macos_click_attribution_e2e.rs": "macos.rs:3313-3315 cfg(test) 引入；文件头实机回归测试",
    "crates/screenpipe-db/src/failpoint_vfs.rs": "lib.rs:32-33 cfg(test)；文件头 test-only VFS",
    "apps/screenpipe-app-tauri/src-tauri/src/workflows_depth_evals.rs": "workflows_runtime.rs:1180-1182 cfg(test) 引入，合成断言",
    "apps/screenpipe-app-tauri/components/chat/charts/chart-fence-eval.ts": "仅评估 harness 与测试导入；不属于产品 renderer",
    "apps/screenpipe-app-tauri/lib/chat/activity-episode-retrieval-eval.ts": "合成评估用例与评分逻辑；eval 脚本/测试消费",
    "scripts/benchmark-search-4474.ts": "文件头明确 manual HTTP load benchmark",
}
FIXTURE_OVERRIDES = {
    "apps/screenpipe-app-tauri/lib/dev/browser-engine-mock.ts",
    "apps/screenpipe-app-tauri/lib/dev/browser-tauri-mock.ts",
    "apps/screenpipe-app-tauri/lib/dev/workflow-tasks-fixture.ts",
    "apps/screenpipe-app-tauri/scripts/workflow-timing-fixture.ts",
    "packages/workflows-ui/src/fixture-platform.ts",
}
TEST_TOOLS = {
    "bun-test-files.ts", "run-bun-tests.ts", "chat-stream-render-benchmark.tsx",
    "vitest.config.ts", "vitest.setup.ts",
}


def git(*args):
    return subprocess.check_output(["git", *args])


def rust_mask(text):
    # 屏蔽字面量和注释但保留偏移，避免把字符串里的括号当作模块结束。
    chars = list(text)
    i = 0
    n = len(text)
    while i < n:
        end = None
        if text.startswith("//", i):
            end = text.find("\n", i)
            if end == -1:
                end = n
        elif text.startswith("/*", i):
            depth, j = 1, i + 2
            while j < n and depth:
                if text.startswith("/*", j):
                    depth += 1
                    j += 2
                elif text.startswith("*/", j):
                    depth -= 1
                    j += 2
                else:
                    j += 1
            end = j
        else:
            raw = re.match(r'(?:br|cr|r)(#{0,255})"', text[i:]) if text[i] in "brc" and (i == 0 or not (text[i-1].isalnum() or text[i-1] == "_")) else None
            if raw:
                closer = '"' + raw.group(1)
                j = text.find(closer, i + raw.end())
                end = n if j == -1 else j + len(closer)
            elif text[i] == '"':
                j = i + 1
                while j < n:
                    if text[j] == "\\":
                        j += 2
                    elif text[j] == '"':
                        j += 1
                        break
                    else:
                        j += 1
                end = j
            elif text[i] == "'":
                char = re.match(r"'(?:\\(?:u\{[0-9a-fA-F_]+\}|x[0-9a-fA-F]{2}|.)|[^'\\\n])'", text[i:])
                if char:
                    end = i + char.end()
        if end is None:
            i += 1
        else:
            for j in range(i, min(end, n)):
                if chars[j] not in "\r\n":
                    chars[j] = " "
            i = end
    return "".join(chars)


def test_only_cfg(expression):
    expression = expression.strip()
    if expression == "test":
        return True
    if expression.startswith("all(") and expression.endswith(")"):
        depth, start, args = 0, 4, []
        for i in range(4, len(expression)-1):
            depth += (expression[i] == "(") - (expression[i] == ")")
            if expression[i] == "," and depth == 0:
                args.append(expression[start:i])
                start = i+1
        args.append(expression[start:-1])
        return any(test_only_cfg(arg) for arg in args)
    return False


def rust_tests(text):
    masked = rust_mask(text)
    ranges, unknown = [], []
    composite = []
    for match in re.finditer(r"#\s*\[\s*cfg\s*\(([^\]]*)\)\s*\]", masked):
        if not test_only_cfg(match.group(1)):
            if re.search(r"\btest\b", match.group(1)):
                composite.append(text[:match.start()].count("\n")+1)
            continue
        start = match.start()
        tail = masked[match.end():]
        item = re.search(r"[;{]", tail)
        line = text[:start].count("\n") + 1
        if not item:
            unknown.append(line)
            continue
        pos = match.end() + item.start()
        if masked[pos] == ";":
            end = pos + 1
        else:
            depth, end = 1, pos + 1
            while end < len(masked) and depth:
                depth += (masked[end] == "{") - (masked[end] == "}")
                end += 1
            if depth:
                unknown.append(line)
                continue
        ranges.append([line, text[:end].count("\n") + (0 if text[:end].endswith("\n") else 1)])
    merged = []
    for start, end in sorted(ranges):
        if merged and start <= merged[-1][1] + 1:
            merged[-1][1] = max(end, merged[-1][1])
        else:
            merged.append([start, end])
    return {"ranges": merged, "lines": sum(b-a+1 for a,b in merged), "unknown_attributes": unknown,
            "shared_or_non_test_cfg_lines": composite,
            "precision": "词法近似；cfg(test)/cfg(all(test,...)) item；共享 cfg 不扣除；非净逻辑行"}


def category(path, text):
    parts = pathlib.PurePosixPath(path).parts
    if "vendor" in parts or "node_modules" in parts:
        return "vendor", "受管 vendor 副本；由所在 Cargo patch/README/许可证确认"
    if path in GENERATED:
        return "generated", GENERATED[path]
    if path.startswith((".specify/scripts/", ".claude/skills/speckit-")):
        return "generated", "Spec Kit 受管生成内容；docs/sdd.md:15-18,121-124 与 manifest"
    if set(parts) & {"locales", "locale", "catalogs"}:
        return "locale", "翻译 catalog 内容；运行时 i18n 实现不按目录整体排除"
    if path in FIXTURE_OVERRIDES or set(parts) & {"examples", "example", "demo", "demos", "fixtures", "__fixtures__", "snapshots", "__snapshots__", "native-test-fixtures"}:
        return "fixture-example", "样例/合成测试环境；各 examples 程序入口或 fixture 导入用途，不是产品实现"
    if (set(parts) & {"tests", "Tests", "__tests__", "__test__", "e2e", "evals", "benches"}
            or TEST_NAMES.search(parts[-1]) or path in TEST_OVERRIDES or parts[-1] in TEST_TOOLS
            or "scripts" in parts and parts[-1].startswith("eval-")
            or path.startswith(("crates/screenpipe-audio-eval/", "crates/screenpipe-meeting-eval/", "apps/screenpipe-app-tauri/src-tauri/livetext-stress/", "packages/e2e/", "packages/cli/npm-e2e/"))):
        return "test", TEST_OVERRIDES.get(path, "独立测试/eval/harness；测试框架导入、test main 或 Cargo eval manifest")
    if parts[0] in {"docs", "specs", ".archify", ".agents", ".claude", ".specify"}:
        return "docs-agent", "文档/规格/Agent 工具产物；不属于产品构建"
    return "production", "第一方实现/构建或维护脚本；不满足前述排除；可依 blob 与调用/配置复核"


def tree_blobs():
    entries = []
    for record in git("ls-tree", "-r", "-z", BASE).split(b"\0"):
        if not record:
            continue
        meta, path = record.split(b"\t", 1)
        mode, kind, oid = meta.decode().split()
        entries.append((path.decode("utf-8"), mode, kind, oid))
    blobs = [r for r in entries if r[2] == "blob" and (not pathlib.PurePosixPath(r[0]).suffix or pathlib.PurePosixPath(r[0]).suffix.lower() in EXTENSIONS)]
    # 一个输入请求文件管道、一个输出管道；批量通信避免逐文件进程及管道相互等待。
    result = subprocess.run(["git", "cat-file", "--batch"], input=("\n".join(r[3] for r in blobs)+"\n").encode(), stdout=subprocess.PIPE, check=True).stdout
    offset = 0
    contents = {}
    for path, mode, kind, oid in blobs:
        end = result.index(b"\n", offset)
        header = result[offset:end].split()
        assert header[:2] == [oid.encode(), b"blob"], (path, header)
        size = int(header[2])
        contents[path] = result[end+1:end+1+size]
        offset = end+size+2
    assert offset == len(result)
    return entries, contents


def inventory():
    entries, blobs = tree_blobs()
    rows, no_suffix, suffixes, excluded = [], [], collections.Counter(), collections.Counter()
    for path, mode, kind, oid in entries:
        suffix = pathlib.PurePosixPath(path).suffix.lower()
        suffixes[suffix or "(无后缀)"] += 1
        data = blobs.get(path, b"")
        if not suffix:
            no_suffix.append({"path": path, "mode": mode, "shebang": data.startswith(b"#!"), "decision": "第一方 shell 脚本" if path.startswith("scripts/dev/") else "Python dmgbuild 配置代码" if path == ".github/scripts/dmgbuild-settings" else "非源码：symlink/ignore/许可/容器配置/占位或 Mach-O"})
        source = suffix in EXTENSIONS or path.startswith("scripts/dev/") and not suffix or path == ".github/scripts/dmgbuild-settings"
        if not source:
            excluded[suffix or "(无后缀)"] += 1
            continue
        try:
            text = data.decode("utf-8")
            if b"\0" in data:
                raise ValueError("NUL 二进制标记")
            cat, reason = category(path, text)
            lines = len(text.splitlines())
            error = None
        except (UnicodeDecodeError, ValueError) as exc:
            text, lines, cat, reason, error = "", None, "unknown", "非 UTF-8 或非文本，保留待核", str(exc)
        row = {"path": path, "blob": oid, "category": cat, "reason": reason, "lines": lines, "error": error}
        if cat == "production" and lines is not None and lines > 800:
            row["tests"] = rust_tests(text) if suffix == ".rs" else {"ranges": [], "lines": None, "precision": "未识别独立内嵌测试；物理总行保留，不声称精确净生产行"}
        rows.append(row)
    paths = [r["path"] for r in rows]
    counts = collections.Counter(r["category"] for r in rows)
    assert len(set(paths)) == len(paths) == sum(counts.values())
    assert any(r["path"].startswith("apps/screenpipe-app-tauri/src-tauri/") for r in rows)
    return {"baseline": BASE, "tree": git("rev-parse", f"{BASE}^{{tree}}").decode().strip(), "tracked": len(entries), "extensions": sorted(EXTENSIONS), "suffix_audit": dict(sorted(suffixes.items())), "non_source_counts": dict(sorted(excluded.items())), "no_suffix_audit": no_suffix, "counts": dict(sorted(counts.items())), "rows": rows}


def git_path(value):
    if not value.startswith('"'):
        return value
    # Git C quote 的八进制转义按 UTF-8 字节解释，不用 Python 字符串 escape 猜测。
    out = bytearray()
    i = 1
    escapes = {"a": 7, "b": 8, "t": 9, "n": 10, "v": 11, "f": 12, "r": 13, "\\": 92, '"': 34}
    while i < len(value)-1:
        if value[i] != "\\":
            out.extend(value[i].encode())
            i += 1
        elif value[i+1] in "01234567":
            m = re.match(r"[0-7]{1,3}", value[i+1:])
            out.append(int(m.group(), 8))
            i += 1+len(m.group())
        else:
            out.append(escapes[value[i+1]])
            i += 2
    return out.decode("utf-8")


def history(raw):
    commits, touched, current = [], collections.Counter(), set()
    for line in raw.splitlines():
        if re.fullmatch(r"@@[0-9a-f]{40}", line):
            touched.update(current)
            current.clear()
            commits.append(line[2:])
        elif line:
            a,b,path = line.split("\t", 2)
            assert commits and (a.isdigit() or a == "-") and (b.isdigit() or b == "-"), line
            current.add(git_path(path))
    touched.update(current)
    return {"baseline": BASE, "commits": commits, "counts": dict(sorted(touched.items()))}


def self_test():
    assert [len(t.splitlines()) for t in ("", "a\r\nb\r\n", "a", "a\n"*800, "a\n"*801)] == [0,2,1,800,801]
    text = 'fn before() {}\n#[cfg(test)]\nmod tests {\n let s = r#" } "#; /* } /* { */ */\n}\nfn after() {}\n#[cfg(test)]\nfn second() { let ch = \'{\'; }\nfn last() {}\n'
    assert rust_tests(text)["ranges"] == [[2,5],[7,8]], rust_tests(text)
    assert rust_tests(text)["lines"] == 6
    assert rust_tests('#[cfg(test)]\nmod x {')["unknown_attributes"] == [1]
    assert rust_tests('#[cfg(all(test, target_os = "macos"))]\nmod x {}\nfn after() {}')["ranges"] == [[1,2]]
    assert rust_tests('#[cfg(any(test, windows))]\nfn shared() {}')["lines"] == 0
    assert category("src/generated-json.d.ts", "declare module x {}")[0] == "production"
    assert category("vendor/p/tests/a.rs", "")[0] == "vendor"
    assert category("src/build/a.rs", "")[0] == "production"
    sample = '@@'+'a'*40+'\n1\t2\ta.rs\n-\t-\ta.rs\n-\t-\t"x\\t\\344\\270\\255.rs"\n@@'+'b'*40+'\n0\t1\ta.rs\n'
    assert history(sample)["counts"] == {"a.rs":2,"x\t中.rs":1}
    print("passed: 10 assertions（含5个行数样本）；行数边界、双测试区/测试后生产代码、原始字符串/嵌套注释、截断、分类、Git C quote/二进制/提交去重")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=("self-test", "inventory", "history"))
    parser.add_argument("--input", type=pathlib.Path)
    parser.add_argument("--output", type=pathlib.Path)
    args = parser.parse_args()
    if args.mode == "self-test":
        self_test()
        return
    result = inventory() if args.mode == "inventory" else history(args.input.read_text(encoding="utf-8"))
    text = json.dumps(result, ensure_ascii=False, sort_keys=True, indent=2)+"\n"
    if args.output:
        args.output.write_text(text, encoding="utf-8")
    else:
        sys.stdout.write(text)
    print(f"SHA256 {hashlib.sha256(text.encode()).hexdigest()}", file=sys.stderr)


if __name__ == "__main__":
    main()
