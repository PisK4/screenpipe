// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { dlopen } from "bun:ffi";
import {
  closeSync, constants, existsSync, lstatSync, mkdirSync, mkdtempSync,
  openSync, readFileSync, writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const APP_ROOT = resolve(import.meta.dir, "..");
const INSTALLED = "/Applications/screenpipe.app";
const EXECUTABLE = join(INSTALLED, "Contents/MacOS/screenpipe-app");
const CANDIDATE = join(APP_ROOT, "src-tauri/target/debug-dev/bundle/macos/screenpipe.app");
const DATA_ROOT = join(homedir(), ".screenpipe");
const IDENTITY_LOG = join(DATA_ROOT, "update-install.log");
const LIBSYSTEM = "/usr/lib/libSystem.B.dylib";

type Bundle = { identifier: string; version: string; hash: string; authority: string; requirement: string };
type RunningIdentity = { pid: number; hash: string; identifier: string; executable: string; started: number; uid: number };
type Health = { status?: string; frame_status?: string; last_frame_timestamp?: string; startup?: { phase?: string }; pipeline?: { frames_db_written?: number } };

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
        "SCREENPIPE_DATA_DIR", "SCREENPIPE_PORT", "SCREENPIPE_FOCUS_PORT",
        "SCREENPIPE_API_KEY", "SCREENPIPE_LOCAL_API_KEY", "SCREENPIPE_LOCAL_API_URL",
        "SCREENPIPE_API_URL", "SCREENPIPE_MANUAL_HANDOFF_BUILD", "SCREENPIPE_AI_TOOLS_HOME",
        "TAURI_CONFIG", "CARGO_TARGET_DIR", "CARGO_BUILD_TARGET",
      ].includes(name)) delete env[name];
  }
  return { ...env, SCREENPIPE_LOCAL_EDITION: "1", SCREENPIPE_I18N_MODE: "cached",
    SCREENPIPE_DISABLE_TELEMETRY: "1", APPLE_SIGNING_IDENTITY: identity };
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
  "仅支持使用原 ~/.screenpipe 的标准 screenpipe.app；开发隔离包或其他 edition 不可安装");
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

function processStamp(pid: number): ProcessStamp {
  const result = Bun.spawnSync(["/bin/ps", "-p", String(pid), "-o", "lstart="], { stdout: "pipe", stderr: "pipe" });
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
  const launchTime = Date.parse(stamp);
  requireCondition(Number.isFinite(launchTime) && Math.abs(identity.started / 1000 - launchTime) < 1000,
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

async function install(checkOnly: boolean): Promise<void> {
  const old = inspectBundle(INSTALLED);
  const pid = listener(3030);
  requireCondition(pid && listener(11435) === pid, "仅支持已有 App 正在标准端口正常录制的本地更新");
  const stamp = verifyOwner(pid, old);
  const before = await health();
  requireCondition(persistedFrames(before, Date.now() - 120_000) !== undefined,
    "当前屏幕录制未就绪、已暂停或不健康；保留用户状态，请先在 App 中确认");
  requireCondition(existsSync("/usr/bin/lockf") && (Bun.which("sccache") || existsSync(join(homedir(), ".local/bin/sccache"))),
    "官方构建队列和 sccache 必须可用，拒绝本地编译 fallback");
  requireCondition(Bun.which("cargo"), "PATH 中缺少 cargo；请将已安装 Rust 工具链加入 PATH 后重试");
  const identity = process.env.APPLE_SIGNING_IDENTITY || old.authority;
  const identities = command(["/usr/bin/security", "find-identity", "-v", "-p", "codesigning"]);
  requireCondition(identities.split("\n").some(line => line.includes(`"${identity}"`)
    || /^[a-f\d]{40}$/i.test(identity) && line.toLowerCase().includes(identity.toLowerCase())),
    "找不到所选签名私钥，请设置 APPLE_SIGNING_IDENTITY 为现有稳定证书");
  console.log(`已核验 PID ${pid}、原数据目录、主动交接能力和签名身份 ${identity}。`);
  if (checkOnly) {
    console.log("检查通过；未构建、未替换，也未重启 App。");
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
  const receipt = { source: APP_ROOT, backup, oldPid: pid, oldHash: old.hash, newHash: candidate.hash,
    startedAt: new Date().toISOString(), stage: "staging", newPid: undefined as number | undefined };
  const save = () => writeFileSync(join(directory, "install.json"), `${JSON.stringify(receipt, null, 2)}\n`, { mode: 0o600 });
  save();
  try {
    command(["/usr/bin/ditto", CANDIDATE, backup]);
    requireCondition(inspectBundle(backup).hash === candidate.hash, "暂存包与已验证产物不一致");
    requireCondition(inspectBundle(INSTALLED).hash === old.hash && stillOriginalProcess(pid, stamp)
      && listener(3030) === pid && listener(11435) === pid, "构建期间 App 或进程已改变，取消安装");
    verifyOwner(pid, old);
    requireCondition(persistedFrames(await health(), Date.now() - 120_000) !== undefined,
      "构建期间录制已暂停或不健康，取消安装");
    const started = Date.now();
    swapBundles(INSTALLED, backup);
    receipt.stage = "swapped";
    save();
    console.log(`旧 App 备份：${backup}`);
    // 让旧实例主动持久化设置并 drain；直接启动候选包会向旧实例发 SIGTERM。
    command(["/usr/bin/osascript", "-e", 'tell application id "screenpi.pe" to «event aevtrapp»']);
    receipt.stage = "waiting_for_capture";
    save();
    const deadline = Date.now() + 120_000;
    let frameState: { pid: number; first: number } | undefined;
    let lastProgress = 0;
    let relaunched = false;
    while (Date.now() < deadline) {
      if (Date.now() - lastProgress > 10_000) {
        console.log("等待旧实例完成交接、新实例连续持久化屏幕帧……");
        lastProgress = Date.now();
      }
      const nextPid = listener(3030);
      const oldExited = !stillOriginalProcess(pid, stamp);
      // 旧实例已退出但端口为空时，共用 helper 可能还在等待系统释放采集资源
      // 或正要 exec。只有 helper 已结束且替代进程尚未出现才允许一次兜底。
      if (!relaunched && oldExited && nextPid === undefined) {
        const copies = runningCopies(command(["/bin/ps", "-ax", "-o", "pid=,uid=,comm=,args="]), EXECUTABLE);
        if (shouldRelaunchThroughLaunchServices({
          oldExited, listener: nextPid, appRunning: copies.app, handoffRunning: copies.handoff,
        })) {
          relaunched = true;
          console.log("旧实例已退出，交接 helper 与替代实例均不存在；通过 LaunchServices 重新打开已安装 App。");
          command(["/usr/bin/open", "-a", INSTALLED]);
        }
      }
      if (oldExited && nextPid && nextPid !== pid && listener(11435) === nextPid) {
        const registration = registeredIdentity(nextPid);
        if (registration?.hash === candidate.hash) {
          let next: Health | undefined;
          try { next = await health(); } catch { /* 重启中的瞬时 HTTP 错误继续等待。 */ }
          const count = next && persistedFrames(next, started);
          if (count !== undefined) {
            // 计数按进程重新起算，避免重启前后两个进程的帧数拼成连续增长。
            const growth = frameGrowth(frameState, nextPid, count);
            frameState = growth.state;
            if (growth.grown) {
              verifyOwner(nextPid, candidate);
              receipt.newPid = nextPid;
              receipt.stage = "verified";
              save();
              console.log(`安装验证通过：PID ${nextPid}，持久帧 ${frameState.first} → ${count}，原数据目录不变。`);
              console.log(`安装记录：${join(directory, "install.json")}`);
              return;
            }
          }
        }
      }
      await Bun.sleep(1000);
    }
    throw new Error("120 秒内未完成交接及连续写帧验证；请查看 ~/.screenpipe/update-install.log 和 App 状态");
  } catch (error) {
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
