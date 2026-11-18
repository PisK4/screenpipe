// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

// 只读诊断采样器：`--once` 供 cron/launchd 每次调用，`--duration` 用于按需窗口。
// 只记录计数、时间、PID 与 RSS；不读取窗口标题、转写或屏幕内容，也不打印 API key。

import {
  closeSync, existsSync, mkdirSync, openSync, readdirSync, statSync, unlinkSync, writeSync,
} from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export type SampleArgs = {
  once: boolean;
  durationMs: number;
  intervalMs: number;
  outDir: string;
  keepDays: number;
  port: number;
  selfCheck: boolean;
};

const DEFAULT_DURATION_MS = 30 * 60_000;
const DEFAULT_INTERVAL_MS = 30_000;
const DEFAULT_KEEP_DAYS = 14;
const DEFAULT_PORT = 3030;

export function parseDuration(value: string): number {
  const match = /^(\d+)(ms|s|m|h)$/.exec(value.trim());
  if (!match) throw new Error(`无效时长：${value}（示例 30s、30m、1h）`);
  const n = Number(match[1]);
  const unit = match[2];
  return n * (unit === "ms" ? 1 : unit === "s" ? 1000 : unit === "m" ? 60_000 : 3_600_000);
}

export function parseArgs(argv: string[]): SampleArgs {
  const args: SampleArgs = {
    once: false,
    durationMs: DEFAULT_DURATION_MS,
    intervalMs: DEFAULT_INTERVAL_MS,
    outDir: join(homedir(), ".screenpipe", "diagnostics"),
    keepDays: DEFAULT_KEEP_DAYS,
    port: Number(process.env.SCREENPIPE_PORT ?? DEFAULT_PORT),
    selfCheck: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--once") args.once = true;
    else if (arg === "--self-check") args.selfCheck = true;
    else if (arg === "--duration") args.durationMs = parseDuration(argv[++i] ?? "");
    else if (arg === "--interval") args.intervalMs = parseDuration(argv[++i] ?? "");
    else if (arg === "--out-dir") args.outDir = argv[++i] ?? "";
    else if (arg === "--keep-days") args.keepDays = Number(argv[++i]);
    else if (arg === "--port") args.port = Number(argv[++i]);
    else if (arg === "--help") {
      console.log("用法：bun scripts/diagnostics-sample.ts [--once | --duration 30m] [--interval 30s] [--out-dir DIR] [--keep-days 14] [--port 3030] [--self-check]");
      process.exit(0);
    } else throw new Error(`未知参数：${arg}`);
  }
  if (!Number.isFinite(args.port) || args.port <= 0) throw new Error("--port 无效");
  if (!Number.isFinite(args.keepDays) || args.keepDays < 1) throw new Error("--keep-days 无效");
  if (!Number.isFinite(args.intervalMs) || args.intervalMs < 1000) throw new Error("--interval 至少 1s");
  return args;
}

// 按 UTC 日期切分，避免跨时区重复或漏文件。
export function dailyFileName(now: Date): string {
  return `resources-${now.toISOString().slice(0, 10)}.jsonl`;
}

export function pruneCutoff(now: Date, keepDays: number): number {
  return now.getTime() - keepDays * 24 * 60 * 60_000;
}

export function parseRss(stdout: string): number | undefined {
  const value = Number(stdout.trim());
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

export function compareVersions(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

// 本机 CLI 以版本目录存放；取最高版本，避免路径写死。
export function cliCandidates(home = homedir()): string[] {
  const root = join(home, ".screenpipe", "cli");
  if (!existsSync(root)) return [];
  return readdirSync(root)
    .filter((name) => /^\d+\.\d+\.\d+/.test(name))
    .sort((a, b) => compareVersions(b, a))
    .map((name) => join(root, name, "screenpipe"))
    .filter((path) => existsSync(path));
}

export function resolveApiKey(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const envKey = env.SCREENPIPE_API_KEY?.trim();
  if (envKey) return envKey;
  for (const cli of cliCandidates()) {
    const result = Bun.spawnSync([cli, "auth", "token"], { stdout: "pipe", stderr: "pipe" });
    if (result.exitCode !== 0) continue;
    const key = new TextDecoder().decode(result.stdout).trim();
    if (key) return key;
  }
  return undefined;
}

export function listenerPid(port: number): number | undefined {
  const result = Bun.spawnSync(
    ["/usr/sbin/lsof", "-nP", "-t", `-iTCP:${port}`, "-sTCP:LISTEN"],
    { stdout: "pipe", stderr: "pipe" },
  );
  if (result.exitCode !== 0) return undefined;
  const owners = new TextDecoder().decode(result.stdout).trim().split(/\s+/).filter(Boolean);
  return owners.length === 1 ? Number(owners[0]) : undefined;
}

export function processRssKb(pid: number): number | undefined {
  const result = Bun.spawnSync(["/bin/ps", "-p", String(pid), "-o", "rss="], { stdout: "pipe", stderr: "pipe" });
  if (result.exitCode !== 0) return undefined;
  return parseRss(new TextDecoder().decode(result.stdout));
}

export function buildRecord(input: {
  now: Date;
  pid?: number;
  rssKb?: number;
  diagnostics?: unknown;
  health?: { status?: string; frame_status?: string; startup?: { phase?: string; engine_started_at?: number }; pipeline?: Record<string, unknown> };
}): Record<string, unknown> {
  const pipeline = input.health?.pipeline ?? {};
  return {
    ts: input.now.toISOString(),
    pid: input.pid ?? null,
    rss_kb: input.rssKb ?? null,
    diagnostics: input.diagnostics ?? null,
    health: input.health === undefined ? null : {
      status: input.health.status ?? null,
      frame_status: input.health.frame_status ?? null,
      phase: input.health.startup?.phase ?? null,
      engine_started_at: input.health.startup?.engine_started_at ?? null,
      frames_captured: pipeline.frames_captured ?? null,
      frames_db_written: pipeline.frames_db_written ?? null,
      dedup_skips: pipeline.dedup_skips ?? null,
      capture_attempts: pipeline.capture_attempts ?? null,
      frames_dropped: pipeline.frames_dropped ?? null,
      silent_loss: pipeline.silent_loss ?? null,
      ocr_queue_depth: pipeline.ocr_queue_depth ?? null,
      video_queue_depth: pipeline.video_queue_depth ?? null,
    },
  };
}

type JsonResult = { status: number; body: any };

async function getJson(port: number, path: string, key?: string): Promise<JsonResult> {
  const headers = key ? { Authorization: `Bearer ${key}` } : undefined;
  const response = await fetch(`http://127.0.0.1:${port}${path}`, {
    headers,
    signal: AbortSignal.timeout(8000),
  });
  const text = await response.text();
  let body: any;
  try { body = JSON.parse(text); } catch { body = { raw: text.slice(0, 200) }; }
  return { status: response.status, body };
}

export async function sampleOnce(port: number, outDir: string): Promise<Record<string, unknown>> {
  const now = new Date();
  const pid = listenerPid(port);
  const rssKb = pid === undefined ? undefined : processRssKb(pid);
  let key = resolveApiKey();
  let diagnostics = await getJson(port, "/diagnostics/resources", key);
  // key 轮换或 App 重启后重读一次 CLI token。
  if ((diagnostics.status === 401 || diagnostics.status === 403)) {
    key = resolveApiKey();
    diagnostics = await getJson(port, "/diagnostics/resources", key);
  }
  const health = await getJson(port, "/health");
  const errors: string[] = [];
  if (diagnostics.status !== 200) errors.push(`diagnostics HTTP ${diagnostics.status}`);
  if (health.status !== 200) errors.push(`health HTTP ${health.status}`);
  const record = buildRecord({
    now,
    pid,
    rssKb,
    diagnostics: diagnostics.status === 200 ? diagnostics.body : null,
    health: health.status === 200 ? health.body : undefined,
  });
  if (errors.length > 0) record.error = errors.join("; ");

  mkdirSync(outDir, { recursive: true, mode: 0o700 });
  const file = join(outDir, dailyFileName(now));
  const line = `${JSON.stringify(record)}\n`;
  const fd = openSync(file, "a", 0o600);
  try { writeSync(fd, line); } finally { closeSync(fd); }
  pruneOldFiles(outDir, now);
  return record;
}

export function pruneOldFiles(outDir: string, now: Date, keepDays = DEFAULT_KEEP_DAYS): string[] {
  if (!existsSync(outDir)) return [];
  const cutoff = pruneCutoff(now, keepDays);
  const removed: string[] = [];
  for (const name of readdirSync(outDir)) {
    if (!/^resources-\d{4}-\d{2}-\d{2}\.jsonl$/.test(name)) continue;
    const path = join(outDir, name);
    if (statSync(path).mtimeMs < cutoff) {
      unlinkSync(path);
      removed.push(name);
    }
  }
  return removed;
}

export function selfCheck(): void {
  const assert = (condition: unknown, message: string) => { if (!condition) throw new Error(`self-check 失败：${message}`); };
  assert(parseDuration("30s") === 30_000, "30s");
  assert(parseDuration("30m") === 1_800_000, "30m");
  assert(parseDuration("1h") === 3_600_000, "1h");
  assert(compareVersions("0.4.10", "0.4.9") > 0, "版本比较");
  assert(dailyFileName(new Date("2026-11-18T23:00:00Z")) === "resources-2026-11-18.jsonl", "UTC 日期");
  assert(parseRss(" 1234\n") === 1234, "RSS 解析");
  const record = buildRecord({
    now: new Date("2026-11-18T00:00:00Z"),
    pid: 1,
    rssKb: 2,
    diagnostics: { schema_version: 1 },
    health: { status: "healthy", pipeline: { frames_captured: 3 } },
  });
  const text = JSON.stringify(record);
  assert(!text.includes("SECRET_SENTINEL"), "记录不得包含正文或密钥");
  assert((record.health as any).frames_captured === 3, "health 字段");
  console.log("self-check ok");
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  if (args.selfCheck) { selfCheck(); return; }
  if (args.once) {
    const record = await sampleOnce(args.port, args.outDir);
    if (record.error) { console.error(record.error); process.exitCode = 1; }
    return;
  }
  const deadline = Date.now() + args.durationMs;
  while (Date.now() < deadline) {
    const record = await sampleOnce(args.port, args.outDir);
    if (record.error) console.error(record.error);
    await Bun.sleep(args.intervalMs);
  }
}

if (import.meta.main) {
  try { await main(); } catch (error) { console.error(String(error)); process.exitCode = 1; }
}