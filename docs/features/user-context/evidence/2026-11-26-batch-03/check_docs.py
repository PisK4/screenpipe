from pathlib import Path
import re
import sys

root = Path.cwd()
base = root / "docs/features"
files = sorted(base.rglob("*.md"))
errors = []
checks = {"files": len(files), "links": 0, "source_refs": 0, "fences": 0, "trailing": 0}

for path in files:
    text = path.read_text(encoding="utf-8")
    rel = path.relative_to(root)
    if text.count("```") % 2:
        errors.append(f"{rel}: unbalanced triple-backtick fence")
    checks["fences"] += text.count("```") // 2

    for number, line in enumerate(text.splitlines(), 1):
        if line.rstrip(" \t") != line:
            checks["trailing"] += 1
            errors.append(f"{rel}:{number}: trailing whitespace")

    for match in re.finditer(r"(?<!!)\[[^\]]*\]\(([^)]+)\)", text):
        target = match.group(1).strip().split()[0].strip("<>")
        if not target or re.match(r"^(?:https?:|mailto:|data:|#)", target):
            continue
        checks["links"] += 1
        path_part, _, fragment = target.partition("#")
        dest = (path.parent / path_part).resolve() if path_part else path.resolve()
        try:
            dest.relative_to(root)
        except ValueError:
            errors.append(f"{rel}: link escapes repository: {target}")
            continue
        if not dest.exists():
            errors.append(f"{rel}: missing link target: {target}")
            continue
        if fragment and dest.suffix == ".md":
            dest_text = dest.read_text(encoding="utf-8")
            anchors = set(re.findall(r"<a\s+id=[\"']([^\"']+)", dest_text))
            for heading in re.findall(r"^#{1,6}\s+(.+?)\s*#*\s*$", dest_text, re.M):
                slug = heading.lower().strip()
                slug = re.sub(r"[^\w\- ]", "", slug, flags=re.UNICODE)
                slug = re.sub(r"\s+", "-", slug)
                anchors.add(slug)
            if fragment not in anchors:
                errors.append(f"{rel}: unresolved markdown anchor: {target}")

    if "evidence" in path.parts:
        pattern = r"(?<![\w/.-])((?:apps|crates|packages|docs)/[^\s`|()]+?\.(?:rs|tsx?|swift|sql|json|mjs|md|toml|ya?ml)):(\d+)(?:[-–](\d+))?"
        for match in re.finditer(pattern, text):
            checks["source_refs"] += 1
            source = root / match.group(1)
            start = int(match.group(2))
            end = int(match.group(3) or start)
            if not source.is_file():
                errors.append(f"{rel}: missing source file {match.group(1)}")
            else:
                count = sum(1 for _ in source.open(encoding="utf-8"))
                if start < 1 or end < start or end > count:
                    errors.append(
                        f"{rel}: source range out of bounds {match.group(1)}:{start}-{end} (lines={count})"
                    )

print(
    f"files={checks['files']} links={checks['links']} "
    f"source_refs={checks['source_refs']} fence_pairs={checks['fences']} "
    f"trailing_whitespace={checks['trailing']}"
)
if errors:
    print(f"FAIL: {len(errors)} issue(s)")
    for error in errors[:100]:
        print(error)
    sys.exit(1)
print("PASS: markdown files, relative links, anchors, evidence source paths/ranges, fences, trailing whitespace")
