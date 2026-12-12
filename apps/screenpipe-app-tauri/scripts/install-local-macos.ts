// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { dlopen } from "bun:ffi";
import {
  closeSync, constants, existsSync, lstatSync, mkdirSync, mkdtempSync,
  openSync, readFileSync, renameSync, rmSync, unlinkSync, writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const APP_ROOT = resolve(import.meta.dir, "..");
const INSTALLED = "/Applications/screenpipe.app";
const EXECUTABLE = join(INSTALLED, "Contents/MacOS/screenpipe-app");
const CANDIDATE = join(APP_ROOT, "src-tauri/target/debug-dev/bundle/macos/screenpipe.app");
const DATA_ROOT = join(homedir(), ".screenpipe");
const IDENTITY_LOG = join(DATA_ROOT, "update-install.log");
const HANDOFF_FILE = "install-handoff.json";
const LIBSYSTEM = "/usr/lib/libSystem.B.dylib";
// 启动/身份阶段与采集写入阶段分开计时：替换成功但采集未确认不能被当成替换失败，
// 暂停/未运行更没有理由等待持久帧。
const STARTUP_DEADLINE_MS = 90_000;
const CAPTURE_DEADLINE_MS = 600_000;
const INTENT_DEADLINE_MS = 30_000;

type Bundle = { identifier: string; version: string; hash: string; authority: string; requirement: string };
type RunningIdentity = { pid: number; hash: string; identifier: string; executable: string; started: number; uid: number };
type Health = { status?: string; frame_status?: string; last_frame_timestamp?: string; startup?: { phase?: string }; pipeline?: { frames_db_written?: number } };
export type InstallMode = "recording" | "paused" | "not_running";
export type InstallState = {
  pid: number;
  capture_intended: boolean;
  capture_running: boolean;
  search_only: boolean;
  keep_search_after_quit: boolean;
};
export type PersistedPause = { trusted: boolean; searchOnly: boolean };

function requireCondition(value: unknown, message: string): asserts value {
  if (!value) throw new Error(message);
}

function command(args: string[]): string {
  const result = Bun.spawnSync(args, { cwd: APP_ROOT, env: process.env, stdout: "pipe", stderr: "pipe" });
  const output = new TextDecoder().decode(result.stdout);
  requireCondition(result.exitCode === 0,
    `${args[0]} 执行失败（${result.exitCode}）：${new TextDecoder().decode(result.stderr).trim()}`);
  return output.trim();
}

export function requirementVerifyArgs(requirement: string, bundle: string): string[] {
  // Inline requirement specifications use -r; -R treats the string as a file.
  return ["/usr/bin/codesign", "--verify", "--deep", "--strict", "-r", requirement, bundle];
}

// 交接 helper 直接 exec 替代包，绕过 LaunchServices 的逐 CDHash Gatekeeper
// 评估。本地签名包没有公证票据，那次 exec 可能被拒绝，即使 bundle 验签通过。
// 通过 LaunchServices 重新打开已安装包等同于用户路径，让系统评估新 CDHash。
// 但 helper 在旧进程退出后还要等待系统释放采集资源；这段窗口里 3030 必然为空。
// 因此兜底必须确认 helper 已不在，且已安装可执行进程尚未启动，不能只看端口。
export function shouldRelaunchThroughLaunchServices(state: {
  oldExited: boolean; listener: number | undefined; appRunning: boolean; handoffRunning: boolean;
}): boolean {
  return state.oldExited && state.listener === undefined && !state.appRunning && !state.handoffRunning;
}

export function localInstallEnvironment(source: NodeJS.ProcessEnv, identity: string): NodeJS.ProcessEnv {
  const env = { ...source };
  for (const name of Object.keys(env)) {
    if (name.startsWith("SCREENPIPE_E2E_") || name.startsWith("TAURI_WEBDRIVER_")
      || name.startsWith("CARGO_PROFILE_") || [
        "NEXT_PUBLIC_SCREENPIPE_E2E", "NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION",
        "SCREENPIPE_LOCAL_EDITION",
        "SCREENPIPE_DATA_DIR", "SCREENPIPE_PORT", "SCREENPIPE_FOCUS_PORT",
        "SCREENPIPE_API_KEY", "SCREENPIPE_LOCAL_API_KEY", "SCREENPIPE_LOCAL_API_URL",
        "SCREENPIPE_API_URL", "SCREENPIPE_MANUAL_HANDOFF_BUILD", "SCREENPIPE_AI_TOOLS_HOME",
        "TAURI_CONFIG", "CARGO_TARGET_DIR", "CARGO_BUILD_TARGET",
      ].includes(name)) delete env[name];
  }
  return { ...env, SCREENPIPE_I18N_MODE: "cached", APPLE_SIGNING_IDENTITY: identity };
}

export function parseSignature(text: string): Omit<Bundle, "version"> {
  const field = (pattern: RegExp) => text.match(pattern)?.[1]?.trim() ?? "";
  const identity = {
    identifier: field(/^Identifier=(.+)$/m), hash: field(/^CDHash=([a-f\d]+)$/m),
    authority: field(/^Authority=(.+)$/m), requirement: field(/^designated => (.+)$/m),
  };
  requireCondition(identity.identifier === "screenpi.pe" && identity.hash && identity.authority
    && identity.requirement.includes("certificate"), "需要具有稳定证书的 screenpi.pe 签名；不接受 ad-hoc 包");
  return identity;
}

function inspectBundle(path: string): Bundle {
  requireCondition(lstatSync(path).isDirectory(), `App 路径不能是符号链接：${path}`);
  command(["/usr/bin/codesign", "--verify", "--deep", "--strict", path]);
  const signature = Bun.spawnSync(["/usr/bin/codesign", "-dv", "--verbose=4", "-r-", path],
    { stdout: "pipe", stderr: "pipe" });
  requireCondition(signature.exitCode === 0, "读取应用签名失败");
  const info = JSON.parse(command(["/usr/bin/plutil", "-convert", "json", "-o", "-", join(path, "Contents/Info.plist")]));
  requireCondition(info.CFBundleIdentifier === "screenpi.pe" && info.CFBundleExecutable === "screenpipe-app"
    && String(info.LSEnvironment?.SCREENPIPE_DEV_USE_PROD_DATA) === "1",
  "仅支持使用原 ~/.screenpipe 的标准 screenpipe.app；开发隔离包不可安装");
  return { ...parseSignature(new TextDecoder().decode(signature.stderr) + "\n" + new TextDecoder().decode(signature.stdout)),
    version: info.CFBundleShortVersionString };
}

export function validateReplacement(old: Bundle, candidate: Bundle): void {
  const version = /^\d+\.\d+\.\d+(?:-[\dA-Za-z.-]+)?(?:\+[\dA-Za-z.-]+)?$/;
  requireCondition(version.test(old.version) && version.test(candidate.version), "应用版本不是有效的 semver");
  requireCondition(old.identifier === candidate.identifier, "应用标识不一致");
  requireCondition(Bun.semver.order(candidate.version.replace(/\+.*/, ""), old.version.replace(/\+.*/, "")) >= 0,
    "拒绝安装比当前 App 更旧的版本");
}

function listener(port: number): number | undefined {
  const result = Bun.spawnSync(["/usr/sbin/lsof", "-nP", "-t", `-iTCP:${port}`, "-sTCP:LISTEN"],
    { stdout: "pipe", stderr: "pipe" });
  const output = new TextDecoder().decode(result.stdout).trim();
  if (result.exitCode === 1 && !output && !result.stderr.length) return undefined;
  requireCondition(result.exitCode === 0, `无法检查端口 ${port} 的进程`);
  const owners = [...new Set(output.split(/\s+/))];
  requireCondition(owners.length === 1 && /^\d+$/.test(owners[0]), `端口 ${port} 有不明确的 owner`);
  return Number(owners[0]);
}

type ProcessStamp = { state: "running"; value: string } | { state: "exited" };
type ProcessRow = { pid: number; uid: number; comm: string; args: string };

const RELAUNCH_HELPER_ARG = "screenpipe-updater-relaunch-helper";

// ps 退出 1 且无输出表示进程已退出；其他失败是被检查错误，不能当成“已退出”。
export function classifyProcessStamp(result: { exitCode: number; stdout: string; stderr: string }): ProcessStamp {
  const value = result.stdout.trim();
  if (result.exitCode === 0 && value) return { state: "running", value };
  if (result.exitCode === 1 && !value && !result.stderr.trim()) return { state: "exited" };
  throw new Error(`无法检查进程状态（${result.exitCode}）：${result.stderr.trim()}`);
}

// ps 固定输出 C locale／UTC，按字段解析，避免 Date.parse 使用本机时区或宽松纠正坏日期。
export function parseProcessStartTime(stamp: string): number | undefined {
  const match = /^(?:Sun|Mon|Tue|Wed|Thu|Fri|Sat)\s+([A-Z][a-z]{2})\s+(\d{1,2}) (\d{2}):(\d{2}):(\d{2}) (\d{4})$/.exec(stamp.trim());
  if (!match) return undefined;
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(match[1]);
  if (month < 0) return undefined;
  const [, , day, hour, minute, second, year] = match.map(Number);
  const value = Date.UTC(year, month, day, hour, minute, second);
  const date = new Date(value);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month && date.getUTCDate() === day
    && date.getUTCHours() === hour && date.getUTCMinutes() === minute && date.getUTCSeconds() === second
    ? value : undefined;
}

export function processStamp(pid: number): ProcessStamp {
  const result = Bun.spawnSync(["/bin/ps", "-p", String(pid), "-o", "lstart="], {
    env: { ...process.env, LC_ALL: "C", TZ: "UTC" }, stdout: "pipe", stderr: "pipe",
  });
  return classifyProcessStamp({ exitCode: result.exitCode, stdout: new TextDecoder().decode(result.stdout),
    stderr: new TextDecoder().decode(result.stderr) });
}

// 运行中且启动时间仍为原值才算原进程；PID 被复用视为旧实例已退出。
function stillOriginalProcess(pid: number, stamp: string): boolean {
  const current = processStamp(pid);
  return current.state === "running" && current.value === stamp;
}

// 解析 ps -ax -o pid=,uid=,comm=,args=；只依赖无空格的 comm 目标，异常行跳过。
export function parseRunningProcesses(text: string): ProcessRow[] {
  const rows: ProcessRow[] = [];
  for (const line of text.split("\n")) {
    const match = /^\s*(\d+)\s+(\d+)\s+(\S+)(?:\s(.*))?$/.exec(line);
    if (match) rows.push({ pid: Number(match[1]), uid: Number(match[2]), comm: match[3], args: match[4] ?? "" });
  }
  return rows;
}

// helper exec 前后 PID 不变：exec 前 comm 为 /bin/sh 且参数含标记；exec 后
// argv[0] 变成已安装可执行路径，与手动启动的实例一样计入 app。
// ps -ax 的 comm 会截断到 16 字符，因此实例识别用 args 首项。
export function runningCopies(text: string, executable: string): { app: boolean; handoff: boolean } {
  const uid = process.getuid!();
  const rows = parseRunningProcesses(text);
  return {
    app: rows.some(row => row.uid === uid && row.args.split(/\s+/)[0] === executable),
    handoff: rows.some(row => row.uid === uid && row.comm === "/bin/sh"
      && row.args.split(/\s+/).includes(RELAUNCH_HELPER_ARG)),
  };
}

// 冷启动要求当前用户没有任何 screenpipe-app 主进程，包括其他 worktree 的
// dev 构建（它们的可执行路径不是 /Applications）。只看 argv[0]，避免把
// grep 之类的参数当成进程。
export function runningScreenpipeInstances(text: string): boolean {
  const uid = process.getuid!();
  return parseRunningProcesses(text).some(row => row.uid === uid
    && /(^|\/)screenpipe-app$/.test(row.args.split(/\s+/)[0] ?? ""));
}

// 只有正在录制时才要求持久帧；暂停/未运行不能因为“没有新帧”被拒绝。
export function classifyInstallMode(input: {
  listener3030: number | undefined;
  listener11435: number | undefined;
  appRunning: boolean;
  handoffRunning: boolean;
  installState: InstallState | undefined;
  startupReady: boolean;
  persistedFrames: number | undefined;
}): InstallMode {
  if (input.listener3030 === undefined && input.listener11435 === undefined) {
    requireCondition(!input.appRunning && !input.handoffRunning,
      "存在未监听标准端口的 screenpipe 进程或交接 helper；拒绝冷启动替换");
    return "not_running";
  }
  requireCondition(input.listener3030 !== undefined && input.listener11435 === input.listener3030,
    "标准端口 3030/11435 的 owner 不一致；无法唯一判定 App 状态");
  const state = input.installState;
  if (!state) {
    // 旧版本没有 /install-state：只有新鲜持久帧能证明正在录制，
    // 绝不能用“没有帧”推断暂停（那正是要修的 bug）。
    requireCondition(input.persistedFrames !== undefined,
      "旧版本未提供 /install-state，且没有健康持久帧证明正在录制；拒绝猜测采集状态");
    return "recording";
  }
  requireCondition(state.pid === input.listener3030, "/install-state 的 PID 与端口 owner 不一致");
  if (state.capture_intended) return "recording";
  requireCondition(input.persistedFrames === undefined, "采集意图为暂停但仍观察到新持久帧；采集状态矛盾");
  requireCondition(input.startupReady, "App 启动阶段尚未 ready；不能按运行中暂停放行");
  return "paused";
}

// 旧版本没有该路由时返回 undefined，由调用方按“只有健康持久帧才能回退”处理。
export async function readInstallState(pid: number): Promise<InstallState | undefined> {
  let response: Response;
  try {
    response = await fetch("http://127.0.0.1:11435/install-state", { signal: AbortSignal.timeout(3000) });
  } catch (error) {
    throw new Error(`无法查询 /install-state：${String(error)}`);
  }
  if (response.status === 404) return undefined;
  requireCondition(response.ok, `/install-state 返回 HTTP ${response.status}；无法唯一判定采集状态`);
  const state = (await response.json()) as InstallState;
  requireCondition(state.pid === pid && typeof state.capture_intended === "boolean",
    "/install-state 响应与端口 owner 不一致");
  return state;
}

// 只有解析成功且 capture_paused=true 的会话文件才算可信持久暂停；
// 缺失或损坏时按现有正常启动语义处理，由调用方记录诊断。
export function readPersistedPause(root: string): PersistedPause {
  const untrusted: PersistedPause = { trusted: false, searchOnly: false };
  let session: unknown;
  try {
    session = JSON.parse(readFileSync(join(root, "search-session.json"), "utf8"));
  } catch { return untrusted; }
  if (typeof session !== "object" || session === null) return untrusted;
  const value = session as Record<string, unknown>;
  if (value.capture_paused !== true || typeof value.resume_search_only !== "boolean") return untrusted;
  return { trusted: true, searchOnly: value.resume_search_only };
}

// 一次性意图标记：仅当前用户可读，带目标 CDHash 与时间戳，供新实例启动早期消费。
export function writeInstallHandoff(root: string, targetHash: string, searchOnly: boolean): void {
  const path = join(root, HANDOFF_FILE);
  const pending = `${path}.tmp`;
  writeFileSync(pending, `${JSON.stringify({
    version: 1, target_hash: targetHash, created_at: new Date().toISOString(),
    capture_intended: false, search_only: searchOnly,
  })}\n`, { mode: 0o600 });
  renameSync(pending, path);
}

export function clearInstallHandoff(root: string): void {
  try { unlinkSync(join(root, HANDOFF_FILE)); } catch { /* 标记已消费或从未写入。 */ }
}

// 阶段 A 只证明新实例已注册、持有标准端口并完成启动；与是否写帧无关。
// 原 ~/.screenpipe 数据库由 verifyOwner 在调用方核验并重试。
export function startupVerified(evidence: {
  oldExited: boolean;
  oldPid: number | undefined;
  newPid: number | undefined;
  candidateHash: string;
  registeredHash: string | undefined;
  listener3030: number | undefined;
  listener11435: number | undefined;
  startupReady: boolean;
}): boolean {
  return evidence.oldExited
    && evidence.newPid !== undefined
    && evidence.newPid !== evidence.oldPid
    && evidence.registeredHash === evidence.candidateHash
    && evidence.listener3030 === evidence.newPid
    && evidence.listener11435 === evidence.newPid
    && evidence.startupReady;
}

// 阶段 B 只对“运行且采集意图为开”的替换有意义；暂停/未运行不得等待帧。
export function captureStageRequired(mode: InstallMode): boolean {
  return mode === "recording";
}

// 暂停（含 Quit-to-search）与可信持久暂停必须在阶段 A 后仍报告 capture_intended=false。
export function intentStageRequired(mode: InstallMode, persistedPause: PersistedPause): boolean {
  return mode === "paused" || (mode === "not_running" && persistedPause.trusted);
}

// 新实例验证通过后删除旧包备份，只留 install.json；采集未确认或失败时保留，便于回滚。
export function removeVerifiedBackup(directory: string, stage: string): boolean {
  if (stage !== "capture_verified" && stage !== "intent_verified" && stage !== "startup_verified") return false;
  rmSync(join(directory, "screenpipe.app"), { recursive: true, force: true });
  return true;
}

function registeredIdentity(pid: number): RunningIdentity | undefined {
  let found: RunningIdentity | undefined;
  for (const line of readFileSync(IDENTITY_LOG, "utf8").split("\n")) {
    const marker = "manual_handoff_ready: identity=";
    const index = line.indexOf(marker);
    if (index < 0) continue;
    try {
      const value = JSON.parse(line.slice(index + marker.length));
      if (value.pid === pid) found = value;
    } catch { /* 日志中的不完整行不能证明进程支持交接。 */ }
  }
  return found;
}

function verifyOwner(pid: number, bundle: Bundle): string {
  requireCondition(command(["/bin/ps", "-p", String(pid), "-o", "comm="]) === EXECUTABLE,
    "端口 owner 不是已安装的 App");
  const current = processStamp(pid);
  requireCondition(current.state === "running", "端口 owner 进程已退出");
  const stamp = current.value;
  const identity = registeredIdentity(pid);
  requireCondition(identity?.hash === bundle.hash && identity.identifier === bundle.identifier
    && identity.executable === EXECUTABLE && identity.uid === process.getuid!(),
  "旧实例未注册匹配的主动交接身份；请由用户正常退出，不允许强制替换");
  const launchTime = parseProcessStartTime(stamp);
  requireCondition(launchTime !== undefined, "无法解析进程启动时间；需要 C locale／UTC 的 ps 输出");
  requireCondition(Math.abs(identity.started / 1000 - launchTime) < 1000,
    "进程启动时间与交接记录不一致");
  const files = command(["/usr/sbin/lsof", "-a", "-p", String(pid), "-Fn"]);
  requireCondition(files.split("\n").some(line => line.startsWith(`n${DATA_ROOT}/storage/`) && line.endsWith("/index.sqlite")),
    "进程未使用原 ~/.screenpipe/storage 数据库");
  return stamp;
}

async function health(): Promise<Health> {
  const response = await fetch("http://127.0.0.1:3030/health", { signal: AbortSignal.timeout(3000) });
  requireCondition(response.ok, `/health 返回 HTTP ${response.status}`);
  return response.json();
}

export function startupReady(value: Health): boolean {
  return value.startup?.phase === "ready";
}

export function persistedFrames(value: Health, since: number): number | undefined {
  const frames = value.pipeline?.frames_db_written;
  if (value.status !== "healthy" || value.frame_status !== "ok" || value.startup?.phase !== "ready"
    || !Number.isFinite(frames) || frames! <= 0
    || !(Date.parse(value.last_frame_timestamp ?? "") >= since)) return undefined;
  return frames;
}

// 只有同一 PID 的持久帧计数增长才算连续写入；PID 变化时重新起算。
export function frameGrowth(current: { pid: number; first: number } | undefined, pid: number, count: number):
  { state: { pid: number; first: number }; grown: boolean } {
  if (!current || current.pid !== pid) return { state: { pid, first: count }, grown: false };
  return { state: current, grown: count > current.first };
}

// macOS 原子交换不会留下安装路径缺失的窗口，旧 bundle 完整留在暂存位置。
export function swapBundles(installed: string, staged: string): void {
  requireCondition(lstatSync(installed).isDirectory() && lstatSync(staged).isDirectory(), "交换路径必须为目录，不能是符号链接");
  const library = dlopen(LIBSYSTEM, { renamex_np: { args: ["cstring", "cstring", "u32"], returns: "int" } });
  try {
    requireCondition(library.symbols.renamex_np(Buffer.from(`${installed}\0`), Buffer.from(`${staged}\0`), 2) === 0,
      "应用包原子交换失败；安装路径未改动");
  } finally { library.close(); }
}

function processList(): string {
  return command(["/bin/ps", "-ax", "-o", "pid=,uid=,comm=,args="]);
}

// 交换前复核：构建/暂存期间采集意图、进程或端口改变即取消，不按旧模式继续。
async function recheckMode(mode: InstallMode, pid: number | undefined, stamp: string | undefined,
  old: Bundle): Promise<void> {
  if (mode === "not_running") {
    requireCondition(listener(3030) === undefined && listener(11435) === undefined,
      "构建期间 App 已启动并占用标准端口，取消冷启动安装");
    const processes = processList();
    const copies = runningCopies(processes, EXECUTABLE);
    requireCondition(!copies.app && !copies.handoff && !runningScreenpipeInstances(processes),
      "构建期间出现 screenpipe 进程，取消冷启动安装");
    return;
  }
  requireCondition(pid !== undefined && stamp !== undefined && stillOriginalProcess(pid, stamp)
    && listener(3030) === pid && listener(11435) === pid, "构建期间 App 或进程已改变，取消安装");
  verifyOwner(pid, old);
  if (mode === "recording") {
    requireCondition(persistedFrames(await health(), Date.now() - 120_000) !== undefined,
      "构建期间录制已暂停或不健康，取消安装");
    return;
  }
  const state = await readInstallState(pid);
  requireCondition(state?.capture_intended === false, "构建期间采集意图已改变，取消安装");
  requireCondition(startupReady(await health()), "构建期间启动阶段未就绪，取消安装");
}

// 阶段 A：新 PID 注册候选 CDHash、持有 3030/11435、使用原数据库并完成启动。
async function waitForStartup(pid: number | undefined, stamp: string | undefined, candidate: Bundle,
  relaunchFallback: boolean): Promise<number> {
  const deadline = Date.now() + STARTUP_DEADLINE_MS;
  let lastError = "新实例尚未注册交接身份";
  let relaunched = false;
  let lastProgress = 0;
  while (Date.now() < deadline) {
    if (Date.now() - lastProgress > 10_000) {
      console.log("等待旧实例完成交接、新实例启动并注册交接身份……");
      lastProgress = Date.now();
    }
    const nextPid = listener(3030);
    const oldExited = pid === undefined || (stamp !== undefined && !stillOriginalProcess(pid, stamp));
    // 旧实例已退出但端口为空时，共用 helper 可能还在等待系统释放采集资源
    // 或正要 exec。只有 helper 已结束且替代进程尚未出现才允许一次兜底。
    if (relaunchFallback && !relaunched && oldExited && nextPid === undefined) {
      const copies = runningCopies(processList(), EXECUTABLE);
      if (shouldRelaunchThroughLaunchServices({
        oldExited, listener: nextPid, appRunning: copies.app, handoffRunning: copies.handoff,
      })) {
        relaunched = true;
        console.log("旧实例已退出，交接 helper 与替代实例均不存在；通过 LaunchServices 重新打开已安装 App。");
        command(["/usr/bin/open", "-a", INSTALLED]);
      }
    }
    if (oldExited && nextPid !== undefined && nextPid !== pid && listener(11435) === nextPid) {
      const registration = registeredIdentity(nextPid);
      let ready = false;
      try { ready = startupReady(await health()); } catch { /* 重启中的瞬时 HTTP 错误继续等待。 */ }
      if (startupVerified({
        oldExited, oldPid: pid, newPid: nextPid, candidateHash: candidate.hash,
        registeredHash: registration?.hash, listener3030: nextPid, listener11435: nextPid, startupReady: ready,
      })) {
        try {
          verifyOwner(nextPid, candidate);
          return nextPid;
        } catch (error) { lastError = String(error); }
      }
    }
    await Bun.sleep(1000);
  }
  throw new Error(`${STARTUP_DEADLINE_MS / 1000} 秒内新实例未完成启动/身份验证（${lastError}）；请查看 ~/.screenpipe/update-install.log 和 App 状态`);
}

// 阶段 B：仅录制模式要求同一 PID 的持久帧计数连续增长。
async function waitForCapture(newPid: number, since: number): Promise<boolean> {
  const deadline = Date.now() + CAPTURE_DEADLINE_MS;
  let frameState: { pid: number; first: number } | undefined;
  let lastProgress = 0;
  while (Date.now() < deadline) {
    if (Date.now() - lastProgress > 10_000) {
      console.log("等待新实例连续持久化屏幕帧……");
      lastProgress = Date.now();
    }
    let next: Health | undefined;
    try { next = await health(); } catch { /* 重启中的瞬时 HTTP 错误继续等待。 */ }
    const count = next && persistedFrames(next, since);
    if (count !== undefined) {
      // 计数按进程重新起算，避免重启前后两个进程的帧数拼成连续增长。
      const growth = frameGrowth(frameState, newPid, count);
      frameState = growth.state;
      if (growth.grown) return true;
    }
    await Bun.sleep(1000);
  }
  return false;
}

async function waitForPausedIntent(newPid: number): Promise<boolean> {
  const deadline = Date.now() + INTENT_DEADLINE_MS;
  while (Date.now() < deadline) {
    try {
      const state = await readInstallState(newPid);
      if (state?.capture_intended === false) return true;
    } catch { /* 新实例启动中的瞬时错误继续等待。 */ }
    await Bun.sleep(500);
  }
  return false;
}

async function install(checkOnly: boolean): Promise<void> {
  const old = inspectBundle(INSTALLED);
  const processes = processList();
  const copies = runningCopies(processes, EXECUTABLE);
  const port3030 = listener(3030);
  const port11435 = listener(11435);
  // 只有标准端口同 PID 且交接身份匹配后才查询 /install-state，避免向别的进程套取状态。
  let pid: number | undefined;
  let stamp: string | undefined;
  let installState: InstallState | undefined;
  let healthValue: Health | undefined;
  if (port3030 !== undefined && port11435 === port3030) {
    pid = port3030;
    stamp = verifyOwner(pid, old);
    installState = await readInstallState(pid);
    healthValue = await health().catch(() => undefined);
  }
  const frames = healthValue && persistedFrames(healthValue, Date.now() - 120_000);
  const mode = classifyInstallMode({
    listener3030: port3030, listener11435: port11435,
    appRunning: copies.app || runningScreenpipeInstances(processes), handoffRunning: copies.handoff,
    installState, startupReady: healthValue !== undefined && startupReady(healthValue), persistedFrames: frames,
  });
  if (mode === "recording") {
    requireCondition(frames !== undefined, "采集意图为录制，但没有健康持久帧；请先在 App 中确认录制状态");
  }
  requireCondition(existsSync("/usr/bin/lockf") && (Bun.which("sccache") || existsSync(join(homedir(), ".local/bin/sccache"))),
    "官方构建队列和 sccache 必须可用，拒绝本地编译 fallback");
  requireCondition(Bun.which("cargo"), "PATH 中缺少 cargo；请将已安装 Rust 工具链加入 PATH 后重试");
  const identity = process.env.APPLE_SIGNING_IDENTITY || old.authority;
  const identities = command(["/usr/bin/security", "find-identity", "-v", "-p", "codesigning"]);
  requireCondition(identities.split("\n").some(line => line.includes(`"${identity}"`)
    || /^[a-f\d]{40}$/i.test(identity) && line.toLowerCase().includes(identity.toLowerCase())),
    "找不到所选签名私钥，请设置 APPLE_SIGNING_IDENTITY 为现有稳定证书");
  console.log(mode === "not_running"
    ? `已核验 App 未运行、已安装包签名与签名身份 ${identity}。`
    : `已核验${mode === "paused" ? "运行中已暂停" : "录制中"}（PID ${pid}）、原数据目录、主动交接能力和签名身份 ${identity}。`);
  if (checkOnly) {
    console.log(mode === "not_running"
      ? "检查通过；将冷启动安装（未构建、未替换、未重启）。"
      : `检查通过；将按 ${mode} 路径替换（未构建、未替换、未重启）。`);
    return;
  }
  const build = Bun.spawn([process.execPath, "run", "tauri:build"], { cwd: APP_ROOT,
    env: localInstallEnvironment(process.env, identity), stdin: "inherit", stdout: "inherit", stderr: "inherit" });
  requireCondition(await build.exited === 0, "官方签名构建失败；已安装 App 未改动");
  const candidate = inspectBundle(CANDIDATE);
  validateReplacement(old, candidate);
  command(requirementVerifyArgs(old.requirement, CANDIDATE));
  if (candidate.hash === old.hash) {
    console.log("构建结果与已安装版本一致，无需重启。");
    return;
  }
  const directory = mkdtempSync("/Applications/.screenpipe-local-install.");
  const backup = join(directory, "screenpipe.app");
  const receipt = { source: APP_ROOT, backup, mode, oldPid: pid, oldHash: old.hash, newHash: candidate.hash,
    startedAt: new Date().toISOString(), stage: "staged", newPid: undefined as number | undefined,
    backupRemoved: false };
  const save = () => writeFileSync(join(directory, "install.json"), `${JSON.stringify(receipt, null, 2)}\n`, { mode: 0o600 });
  save();
  let handoffWritten = false;
  try {
    command(["/usr/bin/ditto", CANDIDATE, backup]);
    requireCondition(inspectBundle(backup).hash === candidate.hash, "暂存包与已验证产物不一致");
    requireCondition(inspectBundle(INSTALLED).hash === old.hash, "构建期间已安装包被替换，取消安装");
    await recheckMode(mode, pid, stamp, old);
    // 未运行时可信任的暂停只来自 search-session.json；解析失败按普通启动语义。
    const persistedPause: PersistedPause = mode === "not_running"
      ? readPersistedPause(DATA_ROOT)
      : { trusted: true, searchOnly: installState?.search_only === true };
    if (mode === "not_running" && !persistedPause.trusted) {
      console.log("未找到可信的持久暂停标记；按现有正常启动语义冷启动 App。");
    }
    // 意图标记必须在交换前写入：旧实例不读取，新实例启动早期消费。
    if (intentStageRequired(mode, persistedPause)) {
      writeInstallHandoff(DATA_ROOT, candidate.hash, persistedPause.searchOnly);
      handoffWritten = true;
    }
    const started = Date.now();
    swapBundles(INSTALLED, backup);
    receipt.stage = "swapped";
    save();
    console.log(`旧 App 备份：${backup}`);
    receipt.stage = "launching";
    save();
    if (mode === "not_running") {
      console.log("App 未运行；通过 LaunchServices 启动已安装的新包。");
      command(["/usr/bin/open", "-a", INSTALLED]);
    } else {
      // 让旧实例主动持久化设置并 drain；直接启动候选包会向旧实例发 SIGTERM。
      command(["/usr/bin/osascript", "-e", 'tell application id "screenpi.pe" to «event aevtrapp»']);
    }
    const newPid = await waitForStartup(pid, stamp, candidate, mode !== "not_running");
    receipt.newPid = newPid;
    receipt.stage = "startup_verified";
    save();
    if (captureStageRequired(mode)) {
      const captured = await waitForCapture(newPid, started);
      receipt.stage = captured ? "capture_verified" : "capture_unverified";
      save();
      console.log(captured
        ? `安装验证通过：PID ${newPid}，持久帧连续增长，原数据目录不变。`
        : `替换成功，但 ${CAPTURE_DEADLINE_MS / 1000} 秒内未确认新实例连续持久化屏幕帧；安装未回滚。`);
    } else if (intentStageRequired(mode, persistedPause)) {
      requireCondition(await waitForPausedIntent(newPid),
        `新实例未保持暂停意图：PID ${newPid} 未报告 capture_intended=false`);
      receipt.stage = "intent_verified";
      save();
      console.log(`安装验证通过：PID ${newPid} 保持暂停（capture_intended=false）。`);
    } else {
      console.log(`安装验证通过：PID ${newPid} 冷启动完成。`);
    }
    clearInstallHandoff(DATA_ROOT);
    try {
      receipt.backupRemoved = removeVerifiedBackup(directory, receipt.stage);
      save();
    } catch (error) {
      console.warn(`删除旧 App 备份失败：${error instanceof Error ? error.message : String(error)}`);
    }
    console.log(receipt.backupRemoved ? "已删除旧 App 备份。" : `旧 App 备份保留在 ${backup}。`);
    console.log(`安装记录：${join(directory, "install.json")}`);
  } catch (error) {
    if (handoffWritten) clearInstallHandoff(DATA_ROOT);
    console.error(`安装未完成验证，阶段=${receipt.stage}；保留 ${directory}，不会强杀或自动回滚活动实例。`);
    throw error;
  }
}

async function main(): Promise<void> {
  requireCondition(process.platform === "darwin", "此命令仅支持 macOS");
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === "--help") {
    console.log("bun run app:install:local [--check]\n仅用于已授权替换的本机 App；--check 只检查前提条件。");
    return;
  }
  requireCondition(args.length === 0 || args.length === 1 && args[0] === "--check", "仅支持 --check 或 --help");
  const root = join(homedir(), "Library/Caches/screenpipe/local-install");
  mkdirSync(root, { recursive: true, mode: 0o700 });
  const metadata = lstatSync(root);
  requireCondition(metadata.isDirectory() && metadata.uid === process.getuid!() && (metadata.mode & 0o077) === 0,
    "安装锁目录必须由当前用户独占");
  const file = openSync(join(root, "install.lock"), constants.O_CREAT | constants.O_RDWR | constants.O_NOFOLLOW, 0o600);
  const library = dlopen(LIBSYSTEM, { flock: { args: ["int", "int"], returns: "int" } });
  try {
    requireCondition(library.symbols.flock(file, 6) === 0, "其他 Worktree 正在构建并安装本地 App，请稍后重试");
    await install(args[0] === "--check");
  } finally { closeSync(file); library.close(); }
}

if (import.meta.main) {
  try { await main(); } catch (error) { console.error(String(error)); process.exitCode = 1; }
}
