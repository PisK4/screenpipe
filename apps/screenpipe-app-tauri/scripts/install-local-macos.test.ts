// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { afterEach, expect, test } from "bun:test";
import { existsSync, lstatSync, mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { captureStageRequired, classifyInstallMode, classifyProcessStamp, clearInstallHandoff, frameGrowth, intentStageRequired, localInstallEnvironment, parseProcessStartTime, processStamp, parseSignature, persistedFrames, parseRunningProcesses, readPersistedPause, removeVerifiedBackup, requirementVerifyArgs, runningCopies, runningScreenpipeInstances, shouldRelaunchThroughLaunchServices, startupVerified, swapBundles, validateReplacement, writeInstallHandoff } from "./install-local-macos";

const roots: string[] = [];
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });

const signature = {
  identifier: "screenpi.pe", version: "2.7.151", hash: "old", authority: "Local Certificate",
  requirement: 'identifier "screenpi.pe" and certificate leaf = H"1234"',
};

test("隔离测试环境不会污染安装包，固定离线翻译与签名", () => {
  const source = { PATH: "/usr/bin", SCREENPIPE_E2E_SEED: "no-audio", SCREENPIPE_E2E_OTHER: "1",
    NEXT_PUBLIC_SCREENPIPE_E2E: "true", NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION: "false",
    SCREENPIPE_DATA_DIR: "/isolated", SCREENPIPE_API_KEY: "secret", SCREENPIPE_PORT: "3171",
    SCREENPIPE_FOCUS_PORT: "11771", TAURI_WEBDRIVER_PORT: "4471", CARGO_TARGET_DIR: "/another",
    CARGO_PROFILE_DEV_DEBUG: "2", TAURI_CONFIG: "e2e", SCREENPIPE_LOCAL_EDITION: "0" };
  const env = localInstallEnvironment(source, "Local Certificate");
  expect(env).toEqual({ PATH: "/usr/bin", SCREENPIPE_I18N_MODE: "cached",
    APPLE_SIGNING_IDENTITY: "Local Certificate" });
  expect(source.SCREENPIPE_DATA_DIR).toBe("/isolated");
});

test("签名检查拒绝其他 bundle 标识和 ad-hoc 包", () => {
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

test("进程检查失败不能被当作已退出", () => {  expect(classifyProcessStamp({ exitCode: 0, stdout: "Wed Nov 18 12:00:00 2026\n", stderr: "" }))
    .toEqual({ state: "running", value: "Wed Nov 18 12:00:00 2026" });
  expect(classifyProcessStamp({ exitCode: 1, stdout: "", stderr: "" })).toEqual({ state: "exited" });
  expect(() => classifyProcessStamp({ exitCode: 1, stdout: "", stderr: "ps: Invalid process id\n" })).toThrow();
  expect(() => classifyProcessStamp({ exitCode: 0, stdout: "  \n", stderr: "" })).toThrow();
  expect(() => classifyProcessStamp({ exitCode: 2, stdout: "", stderr: "" })).toThrow();
});

test("进程启动时间按固定 UTC 格式解析，不依赖宿主时区", () => {
  expect(parseProcessStartTime("Sat Dec 12 08:29:30 2026"))
    .toBe(Date.UTC(2026, 11, 12, 8, 29, 30));
  expect(parseProcessStartTime("Tue Dec  1 00:00:00 2026"))
    .toBe(Date.UTC(2026, 11, 1, 0, 0, 0));
  for (const value of ["六 12月/12 16:29:30 2026", "garbage", "Sat Foo 12 08:29:30 2026",
    "Sat Feb 30 08:29:30 2026", "Sat Dec 12 24:29:30 2026", "Sat Dec 12 08:29:60 2026"]) {
    expect(parseProcessStartTime(value)).toBeUndefined();
  }
});

test.skipIf(process.platform !== "darwin")("真实 ps 在中文环境和非 UTC 时区仍返回固定 UTC 时间", () => {
  const original = { LC_ALL: process.env.LC_ALL, LANG: process.env.LANG, TZ: process.env.TZ };
  try {
    Object.assign(process.env, { LC_ALL: "zh_CN.UTF-8", LANG: "zh_CN.UTF-8", TZ: "Asia/Shanghai" });
    const result = processStamp(process.pid);
    expect(result.state).toBe("running");
    if (result.state !== "running") throw new Error("测试进程意外退出");
    const startedAt = parseProcessStartTime(result.value);
    expect(startedAt).toBeDefined();
    expect(Math.abs(Date.now() - process.uptime() * 1000 - startedAt!)).toBeLessThan(5000);
    expect(process.env.LC_ALL).toBe("zh_CN.UTF-8");
    expect(process.env.TZ).toBe("Asia/Shanghai");
  } finally {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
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

const pausedState = { capture_intended: false, capture_running: false, search_only: false, keep_search_after_quit: true };
const recordingState = { capture_intended: true, capture_running: true, search_only: false, keep_search_after_quit: true };

test("安装预检区分录制、暂停和未运行，歧义状态拒绝", () => {
  const base = { listener3030: 34175, listener11435: 34175, appRunning: true, handoffRunning: false,
    installState: { pid: 34175, ...recordingState }, startupReady: true, persistedFrames: 12 };
  expect(classifyInstallMode(base)).toBe("recording");
  expect(classifyInstallMode({ ...base,
    installState: { pid: 34175, ...pausedState }, persistedFrames: undefined })).toBe("paused");
  expect(classifyInstallMode({ ...base, listener3030: undefined, listener11435: undefined,
    appRunning: false, installState: undefined, startupReady: false, persistedFrames: undefined }))
    .toBe("not_running");
  // 旧版本没有 /install-state：只有新鲜持久帧能回退为录制。
  expect(classifyInstallMode({ ...base, installState: undefined })).toBe("recording");
  expect(() => classifyInstallMode({ ...base, installState: undefined, persistedFrames: undefined })).toThrow();
  // 暂停必须有 ready 启动阶段，且不能同时观察到新帧。
  expect(() => classifyInstallMode({ ...base, installState: { pid: 34175, ...pausedState },
    startupReady: false, persistedFrames: undefined })).toThrow();
  expect(() => classifyInstallMode({ ...base, installState: { pid: 34175, ...pausedState } })).toThrow();
  // 端口 owner 矛盾、残留进程和 PID 不一致都拒绝。
  expect(() => classifyInstallMode({ ...base, listener11435: 7 })).toThrow();
  expect(() => classifyInstallMode({ ...base, listener3030: undefined })).toThrow();
  expect(() => classifyInstallMode({ ...base, listener3030: undefined, listener11435: undefined,
    appRunning: true, installState: undefined, persistedFrames: undefined })).toThrow();
  expect(() => classifyInstallMode({ ...base, handoffRunning: true,
    listener3030: undefined, listener11435: undefined, installState: undefined, persistedFrames: undefined })).toThrow();
  expect(() => classifyInstallMode({ ...base, installState: { pid: 9, ...recordingState } })).toThrow();
});

test("未运行判定覆盖其他 worktree 的 dev 构建，忽略参数中的同名文本", () => {
  const uid = process.getuid!();
  expect(runningScreenpipeInstances(
    `9002 ${uid} /Applications/sc /Applications/screenpipe.app/Contents/MacOS/screenpipe-app -psn_0_1`)).toBe(true);
  expect(runningScreenpipeInstances(
    `9003 ${uid} screenpipe-ap /other/worktree/src-tauri/target/debug-dev/screenpipe-app`)).toBe(true);
  expect(runningScreenpipeInstances(`9004 ${uid} bun bun run dev:tauri`)).toBe(false);
  expect(runningScreenpipeInstances(`9005 ${uid} ugrep ugrep -F /tmp/x/screenpipe-app`)).toBe(false);
  expect(runningScreenpipeInstances(`9006 ${uid + 1} bun /work/screenpipe-app`)).toBe(false);
});

test("未运行时只有可信的持久暂停标记才保持暂停", () => {
  const root = mkdtempSync(join(tmpdir(), "screenpipe-install-pause-"));
  roots.push(root);
  expect(readPersistedPause(root)).toEqual({ trusted: false, searchOnly: false });
  writeFileSync(join(root, "search-session.json"), JSON.stringify({ capture_paused: true, resume_search_only: true }));
  expect(readPersistedPause(root)).toEqual({ trusted: true, searchOnly: true });
  writeFileSync(join(root, "search-session.json"), JSON.stringify({ capture_paused: true, resume_search_only: false }));
  expect(readPersistedPause(root)).toEqual({ trusted: true, searchOnly: false });
  // 未暂停、字段类型不可信或文件损坏都不能算持久暂停。
  writeFileSync(join(root, "search-session.json"), JSON.stringify({ capture_paused: false, resume_search_only: true }));
  expect(readPersistedPause(root).trusted).toBe(false);
  writeFileSync(join(root, "search-session.json"), JSON.stringify({ capture_paused: "true", resume_search_only: true }));
  expect(readPersistedPause(root).trusted).toBe(false);
  writeFileSync(join(root, "search-session.json"), "{interrupted");
  expect(readPersistedPause(root).trusted).toBe(false);
});

test("安装意图标记包含目标 CDHash，仅当前用户可读且可清理", () => {
  const root = mkdtempSync(join(tmpdir(), "screenpipe-install-handoff-"));
  roots.push(root);
  writeInstallHandoff(root, "abcdef12", true);
  const path = join(root, "install-handoff.json");
  const value = JSON.parse(readFileSync(path, "utf8"));
  expect(value).toMatchObject({ version: 1, target_hash: "abcdef12", capture_intended: false, search_only: true });
  expect(Number.isNaN(Date.parse(value.created_at))).toBe(false);
  expect(lstatSync(path).mode & 0o777).toBe(0o600);
  clearInstallHandoff(root);
  expect(existsSync(path)).toBe(false);
  clearInstallHandoff(root);
});

test("阶段 A 要求旧实例退出、新 PID 注册相同 CDHash 并持有标准端口", () => {
  const base = { oldExited: true, oldPid: 10, newPid: 20, candidateHash: "new", registeredHash: "new",
    listener3030: 20, listener11435: 20, startupReady: true };
  expect(startupVerified(base)).toBe(true);
  expect(startupVerified({ ...base, oldExited: false })).toBe(false);
  expect(startupVerified({ ...base, newPid: 10 })).toBe(false);
  expect(startupVerified({ ...base, registeredHash: "old" })).toBe(false);
  expect(startupVerified({ ...base, listener3030: 21 })).toBe(false);
  expect(startupVerified({ ...base, listener11435: 21 })).toBe(false);
  expect(startupVerified({ ...base, startupReady: false })).toBe(false);
  expect(startupVerified({ ...base, newPid: undefined })).toBe(false);
  // 未运行时没有旧 PID，新实例只需自身注册。
  expect(startupVerified({ ...base, oldPid: undefined })).toBe(true);
});

test("验证通过才删除旧包备份，保留 install.json；未确认或中途失败保留备份", () => {
  for (const [stage, removed] of [
    ["capture_verified", true], ["intent_verified", true], ["startup_verified", true],
    ["capture_unverified", false], ["staged", false], ["swapped", false], ["launching", false],
  ] as const) {
    const root = mkdtempSync(join(tmpdir(), "sp-install-backup-"));
    roots.push(root);
    mkdirSync(join(root, "screenpipe.app/Contents"), { recursive: true });
    writeFileSync(join(root, "screenpipe.app/Contents/Info.plist"), "old");
    writeFileSync(join(root, "install.json"), "{}");
    expect(removeVerifiedBackup(root, stage)).toBe(removed);
    expect(existsSync(join(root, "screenpipe.app"))).toBe(!removed);
    expect(existsSync(join(root, "install.json"))).toBe(true);
  }
});

test("阶段 B 只对录制模式生效，暂停与可信持久暂停走意图验证", () => {
  expect(captureStageRequired("recording")).toBe(true);
  expect(captureStageRequired("paused")).toBe(false);
  expect(captureStageRequired("not_running")).toBe(false);
  expect(intentStageRequired("paused", { trusted: true, searchOnly: false })).toBe(true);
  expect(intentStageRequired("not_running", { trusted: true, searchOnly: true })).toBe(true);
  expect(intentStageRequired("not_running", { trusted: false, searchOnly: false })).toBe(false);
  expect(intentStageRequired("recording", { trusted: true, searchOnly: true })).toBe(false);
});
