// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { packExtension } from "@anthropic-ai/mcpb/cli";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "installers");
const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
const read = (file) => readFileSync(path.join(root, file));
const json = (value) => Buffer.from(JSON.stringify(value, null, 2) + "\n");
const icon = readFileSync(path.join(root, "../../apps/screenpipe-app-tauri/src-tauri/icons/512x512.png"));
const license = readFileSync(path.join(root, "../../LICENSE.md"));

// Rebuild instead of shipping a stale dist/. Only explicitly listed files enter
// either archive, never credentials, local config, sources, or node_modules.
execFileSync("bun", ["run", "build"], { cwd: root, stdio: "inherit" });
mkdirSync(output, { recursive: true });
const stage = mkdtempSync(path.join(tmpdir(), "screenpipe-installers-"));
try {
  const manifest = JSON.parse(read("manifest.json"));
  manifest.version = pkg.version;
  manifest.icon = "icon.png";
  const localFiles = {
    "manifest.json": json(manifest),
    "package.json": json({ name: pkg.name, version: pkg.version, license: pkg.license }),
    "dist/index.js": read("dist/index.js"),
    "README.md": read("README.md"),
    "LICENSE.md": license,
    "icon.png": icon,
  };
  for (const [file, bytes] of Object.entries(localFiles)) {
    const target = path.join(stage, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, bytes);
  }
  const localArchive = path.join(output, "screenpipe-local.mcpb");
  if (!await packExtension({ extensionPath: stage, outputPath: localArchive, silent: true })) {
    throw new Error("MCPB validation or packaging failed");
  }

  console.log(`Installers written to ${output}`);
} finally {
  rmSync(stage, { recursive: true, force: true });
}
