// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { afterEach, expect, test } from "bun:test";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { classifyProcessStamp, frameGrowth, localInstallEnvironment, parseSignature, persistedFrames, parseRunningProcesses, requirementVerifyArgs, runningCopies, shouldRelaunchThroughLaunchServices, swapBundles, validateReplacement } from "./install-local-macos";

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

test("仅当旧实例退出、端口空、helper 与替代实例都不存在时才走 LaunchServices", () => {
  const base = { oldExited: true, listener: undefined, appRunning: false, handoffRunning: false };
  expect(shouldRelaunchThroughLaunchServices(base)).toBe(true);
  // helper 在旧进程退出后等待系统释放采集资源时，3030 必为空但不得抢跑。
  expect(shouldRelaunchThroughLaunchServices({ ...base, handoffRunning: true })).toBe(false);
  // 新实例已启动但尚未监听端口，不等于没有新实例。
  expect(shouldRelaunchThroughLaunchServices({ ...base, appRunning: true })).toBe(false);
  expect(shouldRelaunchThroughLaunchServices({ ...base, listener: 4321 })).toBe(false);
  expect(shouldRelaunchThroughLaunchServices({ ...base, oldExited: false })).toBe(false);
  expect(shouldRelaunchThroughLaunchServices({ ...base, oldExited: false, listener: 4321 })).toBe(false);
});

test("进程检查失败不能被当作已退出", () => {
  expect(classifyProcessStamp({ exitCode: 0, stdout: "Wed Nov 18 12:00:00 2026\n", stderr: "" }))
    .toEqual({ state: "running", value: "Wed Nov 18 12:00:00 2026" });
  expect(classifyProcessStamp({ exitCode: 1, stdout: "", stderr: "" })).toEqual({ state: "exited" });
  expect(() => classifyProcessStamp({ exitCode: 1, stdout: "", stderr: "ps: Invalid process id\n" })).toThrow();
  expect(() => classifyProcessStamp({ exitCode: 0, stdout: "  \n", stderr: "" })).toThrow();
  expect(() => classifyProcessStamp({ exitCode: 2, stdout: "", stderr: "" })).toThrow();
});

test("进程枚举区分交接 helper、已启动实例和其他用户进程", () => {
  const uid = process.getuid!();
  const executable = "/Applications/screenpipe.app/Contents/MacOS/screenpipe-app";
  const text = [
    `9000 ${uid} /bin/zsh /bin/zsh -c unrelated`,
    `9001 ${uid} /bin/sh /bin/sh -c old_pid=$1\\\\012exec \"$@\" screenpipe-updater-relaunch-helper 4321 3 ${executable}`,
    // ps -ax 的 comm 会截断到 16 字符，实例识别必须依赖 args 首项。
    `9002 ${uid} /Applications/sc ${executable} -psn_0_1`,
    // 仅出现在参数里（如 grep）不算已启动实例。
    `9004 ${uid} ugrep ugrep -F ${executable}`,
  ].join("\n");
  expect(parseRunningProcesses(text)).toHaveLength(4);
  expect(runningCopies(text, executable)).toEqual({ app: true, handoff: true });
  // 其他用户的同名进程不参与判定。
  expect(runningCopies(`9003 ${uid + 1} /Applications/sc ${executable}`, executable)).toEqual({ app: false, handoff: false });
});

test.skipIf(process.platform !== "darwin")("真实 ps 输出能识别交接 helper 标记", async () => {
  // 复杂命令保持在 shell 中执行，ps 才像真实 helper 一样同时显示 comm 和 $0 标记；
  // 单条简单命令会被 sh exec 成 sleep，标记随之消失。
  const helper = Bun.spawn(["/bin/sh", "-c", "while :; do sleep 1; done", "screenpipe-updater-relaunch-helper", "1"],
    { stdout: "ignore", stderr: "ignore" });
  try {
    const result = Bun.spawnSync(["/bin/ps", "-ax", "-o", "pid=,uid=,comm=,args="], { stdout: "pipe", stderr: "pipe" });
    expect(result.exitCode).toBe(0);
    const text = new TextDecoder().decode(result.stdout);
    expect(runningCopies(text, "/nonexistent/screenpipe.app/Contents/MacOS/screenpipe-app").handoff).toBe(true);
  } finally {
    helper.kill(9);
    await helper.exited;
  }
});

test.skipIf(process.platform !== "darwin")("真实 ps 输出把 exec 后的替代进程识别为已启动实例", async () => {
  // helper exec 后 PID 不变、argv[0] 变为已安装可执行路径；用 exec -a 复现该形态。
  const executable = "/Applications/screenpipe.app/Contents/MacOS/screenpipe-app";
  const app = Bun.spawn(["/bin/sh", "-c", `exec -a ${executable} /bin/sleep 30`],
    { stdout: "ignore", stderr: "ignore" });
  try {
    const result = Bun.spawnSync(["/bin/ps", "-ax", "-o", "pid=,uid=,comm=,args="], { stdout: "pipe", stderr: "pipe" });
    expect(result.exitCode).toBe(0);
    const text = new TextDecoder().decode(result.stdout);
    expect(runningCopies(text, executable)).toEqual({ app: true, handoff: false });
  } finally {
    app.kill(9);
    await app.exited;
  }
});

test("持久帧增长按进程连续计算，重启不拼接", () => {
  const first = frameGrowth(undefined, 100, 5);
  expect(first).toEqual({ state: { pid: 100, first: 5 }, grown: false });
  expect(frameGrowth(first.state, 100, 5).grown).toBe(false);
  expect(frameGrowth(first.state, 100, 6)).toEqual({ state: { pid: 100, first: 5 }, grown: true });
  const restarted = frameGrowth(first.state, 200, 9);
  expect(restarted).toEqual({ state: { pid: 200, first: 9 }, grown: false });
  expect(frameGrowth(restarted.state, 200, 10).grown).toBe(true);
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
