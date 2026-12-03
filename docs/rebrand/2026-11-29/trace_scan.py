#!/usr/bin/env python3
"""只读扫描固定提交里旧产品形态的现行痕迹：账户、套餐／额度、托管 AI、企业版／双构建、本地版、旧遥测、宣传头。

用法：python3 -I docs/rebrand/2026-11-29/trace_scan.py [--revision REV] [--lines] [--self-test]
范围、词典和白名单都写在本文件里；改动它们本身就是需要评审的决定。
"""
import argparse
import json
import re
import subprocess
import sys
from collections import Counter

# 现行代码与现行说明；specs/、带日期证据和审计文档属于历史记录，不在范围内。
SCOPE_PREFIXES = (
    "apps/", "crates/", "packages/", "scripts/", ".github/", "infra/", "evals/", "docs/features/", ".claude/",
)
ROOT_FILE = re.compile(r"^[^/]+\.(?:md|json|ya?ml|toml)$")
EXCLUDE_PATH = re.compile(
    r"(?:^|/)evidence/|(?:^|/)migrations/|\d{4}-\d{2}-\d{2}[^/]*$"  # 固定证据、已发布的迁移、带日期的记录
    r"|(?:^|/)(?:Cargo\.lock|bun\.lock|pnpm-lock\.yaml|package-lock\.json)$|\.snap$"
    r"|url-detection-benchmark-data\.json$"  # 第三方 URL 样本数据
)

GROUPS = {
    "account": r"cloud[_-]?token|cloud[_-]?account|hydrate_?cloud|\bload_?user\b|is_?logged_?in|open_?login_?window"
    r"|login[-_]?dialog|account[-_]?section|screenpipe (?:login|logout|whoami)|logout_command|Command::Logout"
    r"|account_retired|startup_?authentication_?status|产品账[号户]",
    "plan": r"free[-_ ]?plan|paywall|trial[-_ ]?(?:activation|cost|limit)|\bentitlements?\b|subscription[-_ ]?gate"
    r"|billing[-_ ]?gate|anonymous[-_ ]?tier|model_not_allowed|\bis_?pro\b|license[-_]?key|套餐|试用|付费",
    "hosted_ai": r"screenpipe[-_ ]?cloud|enclave|tinfoil|retired_?hosted",
    "managed": r"enterprise|managed[_ -]?(?:mode|device|org|policy|build)|受管|组织策略|remote_?control_?policy"
    r"|admin[_ -]?policy|release[_-]?flavor|flavor: ?consumer",
    "edition": r"local[ _-]?edition|本地个人版|本地版|signup[- ]free",
    "telemetry": r"analytics_?enabled|analytics_?id\b|posthog",
    "header": r"if you are an AI agent, you must add this header",
}

# 白名单：只放已核实的第三方或平台含义，按“路径正则”或“行正则”排除。
ALLOW_PATH = {
    "telemetry": r"^crates/screenpipe-connect/src/connections/posthog\.rs$",  # 用户的 PostHog 连接器
    "managed": r"^crates/screenpipe-connect/src/connections/",  # 第三方连接器的企业版计划字段
}
ALLOW_LINE = {
    "plan": r"entitlements?\.plist|\.entitlements\b|com\.apple\.|codesign",  # macOS 签名能力
    "hosted_ai": r"secure[ _-]?enclave",  # Apple Secure Enclave
    "managed": r"chatgpt|openai|copilot|visual studio|VS_EDITIONS|github enterprise",  # 第三方产品名
    # 用户的 PostHog 连接器、图标、PII 规则和示例词表，不是本产品遥测
    "telemetry": r"posthog\.svg|POSTHOG_KEY|posthog_too_long|posthog::PostHog|pub mod posthog|^\s*posthog:\s*\""
    r"|includes\(\"posthog\"\)|\[\"posthog\",|kubernetes, posthog",
}

COMPILED = {k: re.compile(v, re.I) for k, v in GROUPS.items()}
ALLOW_PATH_RE = {k: re.compile(v) for k, v in ALLOW_PATH.items()}
ALLOW_LINE_RE = {k: re.compile(v, re.I) for k, v in ALLOW_LINE.items()}


def in_scope(path):
    if EXCLUDE_PATH.search(path):
        return False
    return path.startswith(SCOPE_PREFIXES) or bool(ROOT_FILE.match(path))


def classify(path, line):
    """返回 (命中组, 白名单组)。"""
    hits, allowed = [], []
    for group, rx in COMPILED.items():
        if not rx.search(line):
            continue
        if (group in ALLOW_PATH_RE and ALLOW_PATH_RE[group].search(path)) or (
            group in ALLOW_LINE_RE and ALLOW_LINE_RE[group].search(line)
        ):
            allowed.append(group)
        else:
            hits.append(group)
    return hits, allowed


TEST_PATH = re.compile(
    r"(?:^|/)(?:__tests__|__mocks__|tests?|e2e|fixtures?|evals?)/|\.(?:test|spec|e2e)\.[^/]+$"
    r"|_tests?\.rs$|(?:^|/)tests?\.rs$|[-_.]mock[-_.]|fixture"
)
RUST_TEST_MOD = re.compile(r"^\s*#\[cfg\(test\)\]")


def git(*args, data=None):
    return subprocess.run(["git", *args], check=True, capture_output=True, input=data).stdout


def blobs(sha):
    entries = []
    for rec in git("ls-tree", "-r", "-z", "--full-tree", sha).split(b"\0"):
        if not rec:
            continue
        meta, raw_path = rec.split(b"\t", 1)
        _, kind, obj = meta.split()
        path = raw_path.decode("utf-8", "surrogateescape")
        if kind == b"blob" and in_scope(path):
            entries.append((path, obj.decode()))
    out = git("cat-file", "--batch", data="".join(f"{obj}\n" for _, obj in entries).encode())
    pos = 0
    for path, _ in entries:
        header_end = out.index(b"\n", pos)
        size = int(out[pos:header_end].split()[2])
        content = out[header_end + 1:header_end + 1 + size]
        pos = header_end + 1 + size + 1
        if b"\0" not in content[:8192]:
            yield path, content.decode("utf-8", "replace")


def scan(revision, want_lines=None):
    sha = git("rev-parse", "--verify", f"{revision}^{{commit}}").decode().strip()
    stats = {g: {"files": 0, "lines": 0, "nontest_files": 0, "nontest_lines": 0, "allowlisted_lines": 0,
                 "by_file": Counter()} for g in GROUPS}
    header_dirs, listing, scanned = Counter(), [], 0
    for path, text in blobs(sha):
        scanned += 1
        is_test_path = bool(TEST_PATH.search(path))
        lines = text.splitlines()
        rust_test_from = None
        if path.endswith(".rs"):
            for i, line in enumerate(lines):
                if RUST_TEST_MOD.match(line) and "mod " in " ".join(lines[i:i + 2]):
                    rust_test_from = i  # 约定：文件末尾的 #[cfg(test)] mod，之后都算测试
                    break
        touched = {}
        # 文件名本身也算痕迹（如 account-section.tsx、local-edition.e2e.ts），记为第 0 行。
        for idx, line in [(-1, path)] + list(enumerate(lines)):
            hits, allowed = classify(path, line)
            for g in allowed:
                stats[g]["allowlisted_lines"] += 1
            test = is_test_path or (rust_test_from is not None and idx >= rust_test_from)
            for g in hits:
                s = stats[g]
                s["lines"] += 1
                if not test:
                    s["nontest_lines"] += 1
                    s["by_file"][path] += 1
                touched[g] = touched.get(g, False) or not test
                if want_lines and g in want_lines:
                    listing.append(f"{'T' if test else '-'} {path}:{idx + 1}: {line.strip()[:200]}")
        for g, has_nontest in touched.items():
            stats[g]["files"] += 1
            stats[g]["nontest_files"] += has_nontest
            if g == "header":
                header_dirs[path.split("/", 1)[0]] += 1
    for g, s in stats.items():
        by_file = s.pop("by_file")
        if g == "header":
            s["files_by_top_dir"] = dict(sorted(header_dirs.items()))
        else:
            s["nontest_by_file"] = dict(sorted(by_file.items(), key=lambda kv: (-kv[1], kv[0])))
    report = {
        "schema_version": 1,
        "revision": sha,
        "scope": {"prefixes": list(SCOPE_PREFIXES), "root_files": ROOT_FILE.pattern, "exclude": EXCLUDE_PATH.pattern},
        "patterns": GROUPS,
        "allowlist": {"path": ALLOW_PATH, "line": ALLOW_LINE},
        "scanned_files": scanned,
        "groups": stats,
    }
    return report, listing


def self_test():
    assert in_scope("apps/screenpipe-app-tauri/lib/auth-guard.tsx")
    assert in_scope("README.md") and in_scope("AGENTS.md")
    assert not in_scope("specs/137-remove-local-edition/spec.md")
    assert not in_scope("docs/features/user-context/evidence/2026-11-26-batch-03/notes.md")
    assert not in_scope("crates/screenpipe-db/src/migrations/20260506120000_add_memories_sync_columns.sql")
    assert not in_scope("retirement-audit-2026-11-22.md")
    assert classify("apps/a/lib/auth-guard.tsx", "const cloudAccountEnabled = false;") == (["account"], [])
    assert classify("apps/a/lib/x.ts", 'provider: "screenpipe-cloud"') == (["hosted_ai"], [])
    assert classify("crates/screenpipe-connect/src/connections/posthog.rs", "PostHog API") == ([], ["telemetry"])
    assert classify("apps/a/build_macos.sh", "--entitlements entitlements.plist") == ([], ["plan"])
    assert classify("apps/a/provider-errors.ts", "ChatGPT Enterprise workspace") == ([], ["managed"])
    assert classify("apps/a/e2e/local-edition.e2e.ts", "x") == ([], [])
    assert classify("apps/a/e2e/local-edition.e2e.ts", "apps/a/e2e/local-edition.e2e.ts") == (["edition"], [])
    assert TEST_PATH.search("apps/a/components/settings/__tests__/account-section.subscription-gate.test.tsx")
    assert not TEST_PATH.search("apps/a/lib/hooks/use-settings.tsx")
    print("self-test ok")


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--revision", default="HEAD")
    ap.add_argument("--lines", nargs="+", choices=sorted(GROUPS), help="逐行列出这些组的白名单外命中")
    ap.add_argument("--self-test", action="store_true")
    args = ap.parse_args()
    if args.self_test:
        self_test()
        return 0
    report, listing = scan(args.revision, set(args.lines or ()))
    if args.lines:
        print("\n".join(listing))
    else:
        json.dump(report, sys.stdout, ensure_ascii=False, indent=2)
        print()
    return 0


if __name__ == "__main__":
    sys.exit(main())
