"""在隔离夹具中复核固定提交的许可证携带；不编译、不发布。"""

import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tarfile
import tempfile
import tomllib

REVISION = "648c0902e4322c5e11f77920ebcf334a8938fcb2"
CRATE = "crates/screenpipe-cpu-features"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, default=Path(__file__).resolve().parents[3])
    parser.add_argument("--cargo", required=True)
    parser.add_argument("--toolchains", nargs="+", default=["1.94.0", "1.98.0"])
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    repo = args.repo.resolve()

    def git(*parts):
        return subprocess.check_output(["git", "-C", str(repo), *parts])

    def blob(ref, path):
        return git("show", f"{ref}:{path}")

    def copy_tree(ref, prefix, destination):
        paths = git("ls-tree", "-r", "--name-only", ref, "--", prefix).decode().splitlines()
        for name in paths:
            target = destination / Path(name).relative_to(prefix)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(blob(ref, name))

    def run(command, cwd, env=None):
        result = subprocess.run(command, cwd=cwd, env=env, capture_output=True, text=True)
        return {"command": command, "exit_code": result.returncode,
                "stdout": result.stdout, "stderr": result.stderr}

    base = Path(tempfile.mkdtemp(prefix="screenpipe-license-packaging-"))
    data = {"revision": REVISION, "fixture_root": str(base), "cargo": [], "npm": [],
            "limits": ["缩小 workspace 只保留无依赖叶子 crate，源码及包清单取自固定 Git blob",
                       "npm 只验证 LICENSE 收录；未构建 dist、原生绑定或平台 npm 包",
                       "Cargo 使用 --no-verify，不编译、不上传；npm 禁脚本且离线"]}
    env = os.environ.copy()
    env.update(CARGO_HOME=str(base / "cargo-home"), CARGO_NET_OFFLINE="true",
               RUSTUP_AUTO_INSTALL="0")
    for toolchain in args.toolchains:
        for label, ref, fix in [("before", REVISION + "^1", False),
                                ("after", REVISION, False),
                                ("minimal-fix-fixture", REVISION, True)]:
            root = base / toolchain / label
            root.mkdir(parents=True)
            ws = tomllib.loads(blob(ref, "Cargo.toml").decode())["workspace"]["package"]
            if fix:
                ws["license-file"] = "LICENSE.md"
            declarations = "\n".join(f"{key} = {json.dumps(value)}" for key, value in ws.items())
            (root / "Cargo.toml").write_text(
                '[workspace]\nmembers = ["' + CRATE + '"]\nresolver = "2"\n\n'
                '[workspace.package]\n' + declarations + '\n', encoding="utf-8")
            license_bytes = blob(ref, "LICENSE.md")
            (root / "LICENSE.md").write_bytes(license_bytes)
            copy_tree(ref, CRATE, root / CRATE)
            if fix:
                manifest = root / CRATE / "Cargo.toml"
                manifest.write_text(manifest.read_text().replace(
                    "license.workspace = true",
                    "license.workspace = true\nlicense-file.workspace = true"), encoding="utf-8")
            command = [args.cargo, "+" + toolchain, "package", "-p", "screenpipe-cpu-features",
                       "--offline", "--no-verify", "--allow-dirty"]
            item = run(command, root, env)
            item.update(label=label, revision=ref, toolchain=toolchain,
                        cargo_version=run([args.cargo, "+" + toolchain, "--version"], root, env),
                        manifest_sha256=hashlib.sha256((root / CRATE / "Cargo.toml").read_bytes()).hexdigest())
            archives = list((root / "target/package").glob("*.crate"))
            item["archive_members"] = []
            item["license_paths"] = []
            if archives:
                with tarfile.open(archives[0]) as archive:
                    item["archive_members"] = archive.getnames()
                    item["license_paths"] = [name for name in archive.getnames() if "license" in name.lower()]
                    item["root_license_bytes_match"] = any(
                        archive.extractfile(name).read() == license_bytes for name in item["license_paths"])
            item["expected_license_present"] = label != "after"
            item["pass"] = (item["exit_code"] == 0 and
                            bool(item["license_paths"]) == item["expected_license_present"] and
                            (label == "after" or item.get("root_license_bytes_match", False)))
            data["cargo"].append(item)

    user_config, global_config = base / "user.npmrc", base / "global.npmrc"
    user_config.touch()
    global_config.touch()
    data["node_version"] = run(["node", "--version"], base)
    data["npm_version"] = run(["npm", "--version"], base)
    for package in ["sdk", "screenpipe-mcp"]:
        root = base / "npm" / package
        copy_tree(REVISION, "packages/" + package, root)
        (root / "LICENSE.md").write_bytes(blob(REVISION, "LICENSE.md"))
        command = ["npm", "pack", "--dry-run", "--json", "--ignore-scripts", "--offline",
                   "--audit=false", "--fund=false", "--userconfig=" + str(user_config),
                   "--globalconfig=" + str(global_config), "--cache=" + str(base / "npm-cache")]
        item = run(command, root)
        item.update(package=package, copied_root_license=True)
        item["license_paths"] = []
        if item["exit_code"] == 0:
            packed = json.loads(item["stdout"])[0]
            item["package_id"] = packed["id"]
            item["file_count"] = len(packed["files"])
            item["license_paths"] = [entry["path"] for entry in packed["files"]
                                     if "license" in entry["path"].lower()]
            del item["stdout"]
        item["pass"] = item["exit_code"] == 0 and "LICENSE.md" in item["license_paths"]
        data["npm"].append(item)
    data["pass"] = all(item["pass"] for item in data["cargo"] + data["npm"])
    args.output.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"output": str(args.output), "pass": data["pass"],
                      "cargo": [{key: item[key] for key in ["toolchain", "label", "license_paths", "pass"]}
                                for item in data["cargo"]],
                      "npm": [{key: item[key] for key in ["package", "file_count", "license_paths", "pass"]}
                              for item in data["npm"]]}, ensure_ascii=False, indent=2))
    raise SystemExit(0 if data["pass"] else 1)


if __name__ == "__main__":
    main()
