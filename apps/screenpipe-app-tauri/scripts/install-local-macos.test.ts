// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { afterEach, expect, test } from "bun:test";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { localInstallEnvironment, parseSignature, persistedFrames, requirementVerifyArgs, shouldRelaunchThroughLaunchServices, swapBundles, validateReplacement } from "./install-local-macos";

const roots: string[] = [];
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });

const signature = {
  identifier: "screenpi.pe", version: "2.7.151", hash: "old", authority: "Local Certificate",
  requirement: 'identifier "screenpi.pe" and certificate leaf = H"1234"',
};

test("隔离测试环境不会污染安装包，固定本地版和离线翻译", () => {
  const source = { PATH: "/usr/bin", SCREENPIPE_E2E_SEED: "no-audio", SCREENPIPE_E2E_OTHER: "1",
    NEXT_PUBLIC_SCREENPIPE_E2E: "true", NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION: "false",
    SCREENPIPE_DATA_DIR: "/isolated", SCREENPIPE_API_KEY: "secret", SCREENPIPE_PORT: "3171",
    SCREENPIPE_FOCUS_PORT: "11771", TAURI_WEBDRIVER_PORT: "4471", CARGO_TARGET_DIR: "/another",
    CARGO_PROFILE_DEV_DEBUG: "2", TAURI_CONFIG: "e2e", SCREENPIPE_LOCAL_EDITION: "0" };
  const env = localInstallEnvironment(source, "Local Certificate");
  expect(env).toEqual({ PATH: "/usr/bin", SCREENPIPE_LOCAL_EDITION: "1", SCREENPIPE_I18N_MODE: "cached",
    SCREENPIPE_DISABLE_TELEMETRY: "1", APPLE_SIGNING_IDENTITY: "Local Certificate" });
  expect(source.SCREENPIPE_DATA_DIR).toBe("/isolated");
});

test("签名检查拒绝其他 edition 和 ad-hoc 包", () => {
  const output = 'Identifier=screenpi.pe\nCDHash=abcdef12\nAuthority=Local Certificate\ndesignated => identifier "screenpi.pe" and certificate leaf = H"1234"\n';
  expect(parseSignature(output).authority).toBe("Local Certificate");
  expect(() => parseSignature(output.replace("Identifier=screenpi.pe", "Identifier=screenpi.pe.dev"))).toThrow();
  expect(() => parseSignature(output.replace("Authority=Local Certificate\n", ""))).toThrow();
  expect(() => parseSignature(output.replace(' and certificate leaf = H"1234"', ""))).toThrow();
});

test("旧包 requirement 使用内联字符串校验，而不是把字符串当文件路径", () => {
  const args = requirementVerifyArgs(signature.requirement, "/tmp/screenpipe.app");
  expect(args).toContain("-r");
  expect(args).not.toContain("-R");
  expect(args).toContain(signature.requirement);
  expect(args.at(-1)).toBe("/tmp/screenpipe.app");
});

test("仅当旧实例已退出且没有新实例接管时才走 LaunchServices", () => {
  expect(shouldRelaunchThroughLaunchServices(true, undefined)).toBe(true);
  expect(shouldRelaunchThroughLaunchServices(true, 4321)).toBe(false);
  expect(shouldRelaunchThroughLaunchServices(false, undefined)).toBe(false);
  expect(shouldRelaunchThroughLaunchServices(false, 4321)).toBe(false);
});

test("相同版本重建可以替换，降级和不明版本拒绝", () => {
  expect(() => validateReplacement(signature, { ...signature, hash: "new" })).not.toThrow();
  expect(() => validateReplacement(signature, { ...signature, version: "2.7.152+local" })).not.toThrow();
  for (const version of ["2.7.150", "unknown", "2.7.151-beta.1"]) {
    expect(() => validateReplacement(signature, { ...signature, version })).toThrow();
  }
  expect(() => validateReplacement(signature, { ...signature, identifier: "screenpi.pe.beta" })).toThrow();
});

test("进程和端口存在不等于采集通过，必须有本轮持久帧", () => {
  const since = Date.parse("2026-11-17T09:00:00Z");
  const value = { status: "healthy", frame_status: "ok", startup: { phase: "ready" },
    last_frame_timestamp: "2026-11-17T09:00:01Z", pipeline: { frames_db_written: 2 } };
  expect(persistedFrames(value, since)).toBe(2);
  expect(persistedFrames({ ...value, pipeline: { frames_db_written: 0 } }, since)).toBeUndefined();
  expect(persistedFrames({ ...value, frame_status: "disabled" }, since)).toBeUndefined();
  expect(persistedFrames({ ...value, status: "unhealthy" }, since)).toBeUndefined();
  expect(persistedFrames({ ...value, startup: { phase: "starting" } }, since)).toBeUndefined();
  expect(persistedFrames({ ...value, last_frame_timestamp: "2026-11-17T08:59:59Z" }, since)).toBeUndefined();
});

test.skipIf(process.platform !== "darwin")("原子交换保留完整旧 bundle，路径失败不影响已安装目录", () => {
  const root = mkdtempSync(join(tmpdir(), "screenpipe-local-install-test-"));
  roots.push(root);
  const current = join(root, "screenpipe.app");
  const staged = join(root, "stage/screenpipe.app");
  for (const [path, data] of [[current, "old bundle"], [staged, "new bundle"]]) {
    mkdirSync(path, { recursive: true });
    writeFileSync(join(path, "binary"), data);
  }
  swapBundles(current, staged);
  expect(readFileSync(join(current, "binary"), "utf8")).toBe("new bundle");
  expect(readFileSync(join(staged, "binary"), "utf8")).toBe("old bundle");
  expect(() => swapBundles(current, join(root, "missing"))).toThrow();
  expect(readFileSync(join(current, "binary"), "utf8")).toBe("new bundle");
  const link = join(root, "linked.app");
  symlinkSync(staged, link);
  expect(() => swapBundles(current, link)).toThrow();
  expect(existsSync(join(staged, "binary"))).toBe(true);
});
