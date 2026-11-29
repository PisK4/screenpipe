"""固定 Git 提交复核 Cargo license-file 的归档行为和文件差异。"""

import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tarfile
import tempfile
import tomllib

BROKEN_REVISION = "648c0902e4322c5e11f77920ebcf334a8938fcb2"
FOLLOWUP_REVISION = "f7bbb9c83c4c140a30358d6372b64a715138e61b"
CRATES = ["crates/screenpipe-cpu-features", "crates/screenpipe-fs"]


def toml_value(value):
    if isinstance(value, str):
        return json.dumps(value, ensure_ascii=False)
    if isinstance(value, bool):
        return str(value).lower()
    if isinstance(value, (int, float)):
        return str(value)
    if isinstance(value, list):
        return "[" + ", ".join(toml_value(item) for item in value) + "]"
    if isinstance(value, dict):
        return "{ " + ", ".join(f"{key} = {toml_value(item)}" for key, item in value.items()) + " }"
    raise TypeError(f"unsupported TOML value: {value!r}")


def workspace_dependency_references(manifest):
    found = set()

    def visit_sections(value):
        if not isinstance(value, dict):
            return
        for section, entries in value.items():
            if section in {"dependencies", "dev-dependencies", "build-dependencies"}:
                visit(entries)
            else:
                visit_sections(entries)

    def visit(entries):
        if not isinstance(entries, dict):
            return
        for name, item in entries.items():
            if isinstance(item, dict) and item.get("workspace") is True:
                found.add(name)

    visit_sections(manifest)
    return found


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, required=True)
    parser.add_argument("--cargo", required=True)
    parser.add_argument("--toolchains", nargs="+", default=["1.94.0", "1.98.0"])
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    repo = args.repo.resolve()

    def git(*parts):
        return subprocess.check_output(["git", "-C", str(repo), *parts])

    def blob(revision, path):
        return git("show", f"{revision}:{path}")

    def copy_tree(revision, prefix, destination):
        names = git("ls-tree", "-r", "--name-only", revision, "--", prefix).decode().splitlines()
        for name in names:
            target = destination / Path(name).relative_to(prefix)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(blob(revision, name))

    def run(command, cwd, env):
        result = subprocess.run(command, cwd=cwd, env=env, capture_output=True, text=True)
        return {"command": command, "exit_code": result.returncode,
                "stdout": result.stdout, "stderr": result.stderr}

    base = Path(tempfile.mkdtemp(prefix="screenpipe-license-followup-"))
    env = os.environ.copy()
    env.update(CARGO_HOME=os.environ.get("CARGO_HOME", str(Path.home() / ".cargo")),
               CARGO_NET_OFFLINE="true", RUSTUP_AUTO_INSTALL="0")
    data = {
        "broken_revision": BROKEN_REVISION,
        "followup_revision": FOLLOWUP_REVISION,
        "fixture_root": str(base),
        "cargo": [],
        "limits": [
            "Cargo workspace 缩为目标 crate 和它直接引用的 workspace 依赖；源码来自固定 Git blob",
            "cargo package 使用 --offline --no-verify，不编译、不运行、不发布",
            "cargo publish --dry-run 未执行；发布前仍需按正式包配置验证",
        ],
    }

    for toolchain in args.toolchains:
        for crate in CRATES:
            member_runs = {}
            for label, revision, expected_present in [
                ("broken-648c0902e", BROKEN_REVISION, False),
                ("followup-f7bbb9c83", FOLLOWUP_REVISION, True),
            ]:
                member_manifest = tomllib.loads(blob(revision, crate + "/Cargo.toml").decode())
                package = member_manifest["package"]
                root = tomllib.loads(blob(revision, "Cargo.toml").decode())["workspace"]
                workspace_package = root["package"]
                package_entries = "\n".join(
                    f"{key} = {toml_value(value)}" for key, value in workspace_package.items())
                workspace = ('[workspace]\nmembers = ["' + crate + '"]\nresolver = "2"\n\n'
                             '[workspace.package]\n' + package_entries + "\n")
                references = workspace_dependency_references(member_manifest)
                if references:
                    entries = root["dependencies"]
                    workspace += "\n[workspace.dependencies]\n" + "\n".join(
                        f"{name} = {toml_value(entries[name])}"
                        for name in sorted(references)) + "\n"
                fixture = base / toolchain / crate.replace("/", "_") / label
                fixture.mkdir(parents=True)
                (fixture / "Cargo.toml").write_text(workspace, encoding="utf-8")
                license_bytes = blob(revision, "LICENSE.md")
                (fixture / "LICENSE.md").write_bytes(license_bytes)
                copy_tree(revision, crate, fixture / crate)
                command = [args.cargo, "+" + toolchain, "package", "-p", package["name"],
                           "--offline", "--no-verify", "--allow-dirty"]
                item = run(command, fixture, env)
                item.update(label=label, revision=revision, toolchain=toolchain, crate=crate,
                            cargo_version=run([args.cargo, "+" + toolchain, "--version"], fixture, env),
                            manifest_sha256=hashlib.sha256(
                                (fixture / crate / "Cargo.toml").read_bytes()).hexdigest(),
                            expected_license_present=expected_present, archive_members=[], license_paths=[])
                if item["exit_code"] == 0:
                    archives = list((fixture / "target/package").glob("*.crate"))
                    if archives:
                        with tarfile.open(archives[0]) as archive:
                            item["archive_members"] = archive.getnames()
                            item["license_paths"] = [name for name in archive.getnames()
                                                      if Path(name).name.lower() in {"license", "license.md", "copying"}]
                            item["root_license_bytes_match"] = any(
                                archive.extractfile(name).read() == license_bytes
                                for name in item["license_paths"])
                            manifest_member = next((name for name in archive.getnames()
                                                    if name.endswith("/Cargo.toml")
                                                    and not name.endswith("Cargo.toml.orig")), None)
                            item["packaged_license_file"] = None
                            if manifest_member:
                                packaged = tomllib.loads(archive.extractfile(manifest_member).read().decode())
                                item["packaged_license_file"] = packaged.get("package", {}).get("license-file")
                item["pass"] = (
                    item["exit_code"] == 0
                    and bool(item["license_paths"]) == expected_present
                    and (not expected_present or (
                        item.get("root_license_bytes_match", False)
                        and item.get("packaged_license_file") == "LICENSE.md"))
                )
                member_runs[label] = item
                data["cargo"].append(item)

            broken = member_runs["broken-648c0902e"]
            fixed = member_runs["followup-f7bbb9c83"]
            broken_members, fixed_members = set(broken["archive_members"]), set(fixed["archive_members"])
            license_delta = fixed_members - broken_members
            broken["comparison"] = {
                "followup_only_members": sorted(fixed_members - broken_members),
                "broken_only_members": sorted(broken_members - fixed_members),
                "expected_followup_only_members": sorted(fixed["license_paths"]),
                "only_expected_license_added": (license_delta == set(fixed["license_paths"])
                                                 and not (broken_members - fixed_members)),
            }
            broken["pass"] = broken["pass"] and fixed["pass"] and broken["comparison"]["only_expected_license_added"]
            fixed["comparison"] = broken["comparison"]
            fixed["pass"] = fixed["pass"] and broken["comparison"]["only_expected_license_added"]

    data["pass"] = all(item["pass"] for item in data["cargo"])
    args.output.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "output": str(args.output), "pass": data["pass"],
        "cases": [{key: item.get(key) for key in
                   ["toolchain", "label", "crate", "exit_code", "license_paths",
                    "root_license_bytes_match", "packaged_license_file", "comparison", "pass"]}
                  for item in data["cargo"]],
    }, ensure_ascii=False, indent=2))
    raise SystemExit(0 if data["pass"] else 1)


if __name__ == "__main__":
    main()
