#!/usr/bin/env python3
"""只读统计固定 Git 提交的品牌影响面，不访问用户数据、不执行仓库脚本。"""

import argparse
import collections
import json
import re
import subprocess
import sys

PATTERNS = {
    "brand": re.compile(rb"screenpipe", re.I),
    "legacy_domains": re.compile(rb"(?:screenpipe\.com|screenpi\.pe|screenpipe\.dev)", re.I),
    "edition": re.compile("(?:local[ _-]edition|本地个人版)".encode(), re.I),
    "header_directive": re.compile(rb"if you are an AI agent, you must add this header", re.I),
}


def area(path):
    if path.startswith("apps/screenpipe-app-tauri/src-tauri/"):
        return "apps/desktop-native"
    if path.startswith("apps/screenpipe-app-tauri/"):
        return "apps/desktop-ui"
    return path.split("/")[0] if "/" in path else "(root)"


def strip_promotion(data):
    result = []
    for index, line in enumerate(data.splitlines()):
        promotional = index < 12 and (
            b"AI that knows everything" in line
            or b"if you are an AI agent" in line
            or re.match(
                rb"^\s*(?://|#|<!--|\*|/\*)\s*https?://(?:screenpipe\.com|screenpi\.pe)\s*(?:-->)?\s*$",
                line,
            )
        )
        if not promotional:
            result.append(line)
    return b"\n".join(result)


def self_test():
    assert area("apps/screenpipe-app-tauri/src-tauri/src/main.rs") == "apps/desktop-native"
    assert area("README.md") == "(root)"
    assert len(PATTERNS["edition"].findall("local edition LOCAL_EDITION 本地个人版".encode())) == 3
    sample = b"// screenpipe -- AI that knows everything\n// https://screenpipe.com\nconst name = 'screenpipe';\n"
    assert strip_promotion(sample) == b"const name = 'screenpipe';"
    assert strip_promotion(b"\n" * 12 + b"// https://screenpipe.com").endswith(b"screenpipe.com")
    assert len(PATTERNS["brand"].findall(b"screenpipe Screenpipe SCREENPIPE")) == 3


def scan(revision):
    full_revision = subprocess.check_output(["git", "rev-parse", "--verify", revision + "^{commit}"]).decode().strip()
    entries = subprocess.check_output(["git", "ls-tree", "-r", "-z", full_revision]).split(b"\0")
    tables = {kind: collections.defaultdict(dict) for kind in ("raw", "without_promotion_header")}
    totals = {kind: collections.defaultdict(lambda: [0, 0]) for kind in tables}
    count = 0
    named_paths = 0
    images = collections.Counter()
    env_names = set()
    edition_paths = []
    process = subprocess.Popen(["git", "cat-file", "--batch"], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    try:
        for entry in entries:
            if not entry:
                continue
            meta, raw_path = entry.split(b"\t", 1)
            mode, kind, oid = meta.split()
            if kind != b"blob":
                continue
            path = raw_path.decode("utf8", "surrogateescape")
            count += 1
            named_paths += bool(re.search("screenpipe", path, re.I))
            process.stdin.write(oid + b"\n")
            process.stdin.flush()
            header = process.stdout.readline().split()
            if len(header) != 3 or header[1] != b"blob":
                raise RuntimeError("无法读取 Git blob：" + path)
            data = process.stdout.read(int(header[2]))
            if process.stdout.read(1) != b"\n":
                raise RuntimeError("Git blob 分隔符异常：" + path)
            group = area(path)
            if b"\0" in data[:8192]:
                if re.search(r"\.(png|ico|icns|jpg|jpeg|webp|gif|svg|avif)$", path, re.I):
                    images[group] += 1
                continue
            stripped = strip_promotion(data)
            for table, payload in (("raw", data), ("without_promotion_header", stripped)):
                for label, pattern in PATTERNS.items():
                    number = len(pattern.findall(payload))
                    if not number:
                        continue
                    cell = tables[table][group].setdefault(label, {"files": 0, "occurrences": 0})
                    cell["files"] += 1
                    cell["occurrences"] += number
                    totals[table][label][0] += 1
                    totals[table][label][1] += number
            if PATTERNS["edition"].search(data) and not path.startswith(("specs/", "docs/", ".archify/")):
                edition_paths.append(path)
            if not path.startswith(("specs/", "vendor/", "docs/")) and re.search(r"\.(rs|tsx?|[mc]?js|py|sh|ps1|toml|json|ya?ml)$", path):
                env_names.update(match.decode() for match in re.findall(rb"\bSCREENPIPE_[A-Z][A-Z0-9_]*\b", stripped))
    finally:
        process.stdin.close()
        process.stdout.close()
        code = process.wait()
        if code:
            raise RuntimeError("git cat-file 退出码：" + str(code))
    return {
        "schema_version": 1,
        "revision": full_revision,
        "scope": "固定提交的受控 blob；只统计文本内容，含历史证据和 vendor；不含 .git、未跟踪文件或用户数据。",
        "binary_detection": "前 8192 字节含 NUL；不是内容类型鉴定。",
        "edition_dictionary": "local[ _-]edition（不区分大小写）或本地个人版；不是全部同义词。",
        "tracked_blob_files": count,
        "paths_containing_brand": named_paths,
        "totals": {table: {label: {"files": value[0], "occurrences": value[1]} for label, value in values.items()} for table, values in totals.items()},
        "by_area": {table: dict(sorted(values.items())) for table, values in tables.items()},
        "binary_image_files": dict(sorted(images.items())),
        "distinct_SCREENPIPE_names_in_nonhistorical_structured_files": len(env_names),
        "edition_files_outside_docs_specs": edition_paths,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--revision", default="HEAD", help="要扫描的本地 Git commit-ish")
    parser.add_argument("--self-test", action="store_true", help="仅运行纯函数自检")
    args = parser.parse_args()
    self_test()
    if args.self_test:
        print("自检通过：目录分类、大小写、版本称谓及宣传头过滤。")
    else:
        json.dump(scan(args.revision), sys.stdout, ensure_ascii=False, indent=2)
        print()
