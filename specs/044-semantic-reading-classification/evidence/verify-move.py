# screenpipe — AI that knows everything you've seen, said, or heard
# https://screenpipe.com

"""仅核对044固定基线的分类迁移，不扫描或修改产品。"""
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[3]
BASE = "d8ec4486da76568522231104c291e06afc9d12e1"
PREFIX = "crates/screenpipe-semantic/src/parsers/"
OLD = 'pub(super) const IDS: &[&str] = &["github", "gitlab", "hackernews", "wikipedia"];\n'
NEW = OLD.replace("const IDS:", "const READING_SURFACE_IDS:")


def original(name):
    return subprocess.check_output(["git", "show", f"{BASE}:{PREFIX}{name}"], cwd=ROOT).decode()


catalog = original("catalog.rs")
assert catalog.count("super::web_content::IDS") == 2
anchor = "use std::sync::LazyLock;\n\n"
assert catalog.count(anchor) == 1
catalog = catalog.replace(anchor, anchor + NEW + "\n", 1)
catalog = catalog.replace("super::web_content::IDS", "READING_SURFACE_IDS")
web = original("web_content.rs")
assert web.count(OLD) == 1
web = web.replace(OLD, "", 1)
registration = original("mod.rs")
assert registration.count("web_content::IDS") == 1
registration = registration.replace("web_content::IDS", "catalog::READING_SURFACE_IDS", 1)

for name, expected in [("catalog.rs", catalog), ("web_content.rs", web), ("mod.rs", registration)]:
    assert (ROOT / PREFIX / name).read_text() == expected, name
assert "web_content::" not in catalog
assert catalog.count(NEW) == 1
assert "const IDS:" not in web
changed = set(subprocess.check_output(
    ["git", "diff", "--name-only", BASE, "--", "crates/screenpipe-semantic/src"], cwd=ROOT
).decode().splitlines())
assert changed == {PREFIX + name for name in ["catalog.rs", "web_content.rs", "mod.rs"]}, changed
print("passed: exactly three product files; four IDs/order unchanged; catalog owns classification; parser/manifest/registration bodies unchanged")
