// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

// 汇总常驻诊断采样：按重启段差分累计计数，输出可直接粘贴的简报。
// 只读 JSONL，不访问 App、不打印 API key。

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export type SampleRow = {
  ts?: string;
  pid?: number | null;
  rss_kb?: number | null;
  error?: string;
  diagnostics?: any;
  health?: any;
};

export type SummaryOptions = {
  dir: string;
  hours: number;
  file?: string;
};

const COUNTERS: Array<[string, (row: SampleRow) => number | undefined]> = [
  ["prepares", (r) => r.diagnostics?.screenshot?.prepares],
  ["prepared_frames", (r) => r.diagnostics?.screenshot?.prepared_frames],
  ["capture_renders", (r) => r.diagnostics?.screenshot?.capture_renders],
  ["probe_renders", (r) => r.diagnostics?.screenshot?.probe_renders],
  ["renders_total", (r) => r.diagnostics?.screenshot?.renders_total],
  ["base_rgba_copies", (r) => r.diagnostics?.screenshot?.base_rgba_copies],
  ["restore_reuses", (r) => r.diagnostics?.screenshot?.restore_reuses],
  ["restore_skips", (r) => r.diagnostics?.screenshot?.restore_skips],
  ["restore_samples", (r) => r.diagnostics?.screenshot?.restore_samples],
  ["restore_layer_clones", (r) => r.diagnostics?.screenshot?.restore_layer_clones],
  ["coverage_samples", (r) => r.diagnostics?.screenshot?.coverage_samples],
  ["coverage_clones", (r) => r.diagnostics?.screenshot?.coverage_clones],
  ["render_bytes", (r) => r.diagnostics?.screenshot?.render_bytes],
  ["prepare_bytes", (r) => r.diagnostics?.screenshot?.prepare_bytes],
  ["frames_captured", (r) => r.health?.frames_captured],
  ["frames_db_written", (r) => r.health?.frames_db_written],
  ["dedup_skips", (r) => r.health?.dedup_skips],
  ["capture_attempts", (r) => r.health?.capture_attempts],
  ["frames_dropped", (r) => r.health?.frames_dropped],
  ["silent_loss", (r) => r.health?.silent_loss],
];

export function parseArgs(argv: string[]): SummaryOptions {
  const args: SummaryOptions = { dir: join(homedir(), ".screenpipe", "diagnostics"), hours: 24 };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--hours") args.hours = Number(argv[++i]);
    else if (arg === "--dir") args.dir = argv[++i] ?? "";
    else if (arg === "--file") args.file = argv[++i];
    else if (arg === "--help") {
      console.log("用法：bun scripts/diagnostics-summarize.ts [--hours 24] [--dir DIR | --file FILE]");
      process.exit(0);
    } else throw new Error(`未知参数：${arg}`);
  }
  if (!Number.isFinite(args.hours) || args.hours <= 0) throw new Error("--hours 无效");
  return args;
}

export function loadRows(options: SummaryOptions): SampleRow[] {
  const files = options.file
    ? [options.file]
    : existsSync(options.dir)
      ? readdirSync(options.dir)
        .filter((name) => /^resources-\d{4}-\d{2}-\d{2}\.jsonl$/.test(name))
        .sort()
        .map((name) => join(options.dir, name))
      : [];
  const rows: SampleRow[] = [];
  for (const file of files) {
    for (const line of readFileSync(file, "utf8").split("\n")) {
      if (!line.trim()) continue;
      try { rows.push(JSON.parse(line)); } catch { /* 损坏行不影响其余样本。 */ }
    }
  }
  return rows.sort((a, b) => String(a.ts ?? "").localeCompare(String(b.ts ?? "")));
}

export function filterRows(rows: SampleRow[], cutoff: Date): SampleRow[] {
  return rows.filter((row) => row.ts && Date.parse(row.ts) >= cutoff.getTime());
}

export function segmentRows(rows: SampleRow[]): SampleRow[][] {
  const segments: SampleRow[][] = [];
  let key = "";
  for (const row of rows) {
    const next = `${row.pid ?? 0}:${row.health?.engine_started_at ?? 0}`;
    if (segments.length === 0 || next !== key) {
      segments.push([]);
      key = next;
    }
    segments[segments.length - 1].push(row);
  }
  return segments;
}

export function counterDeltas(segments: SampleRow[][]): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const [name, read] of COUNTERS) {
    let sum = 0;
    for (const segment of segments) {
      for (let i = 1; i < segment.length; i++) {
        const before = read(segment[i - 1]);
        const after = read(segment[i]);
        if (before === undefined || after === undefined) continue;
        // 同一段内计数应单调；异常回退只记非负增量，避免跨重启拼数。
        sum += Math.max(0, after - before);
      }
    }
    totals[name] = sum;
  }
  return totals;
}

export function formatBytes(value: number): string {
  if (value >= 1024 ** 3) return `${(value / 1024 ** 3).toFixed(1)} GB`;
  if (value >= 1024 ** 2) return `${(value / 1024 ** 2).toFixed(1)} MB`;
  if (value >= 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${value} B`;
}

export function summarize(rows: SampleRow[]): string {
  if (rows.length === 0) return "没有可用的采样数据。";
  const first = rows[0];
  const last = rows[rows.length - 1];
  const start = Date.parse(first.ts ?? "");
  const end = Date.parse(last.ts ?? "");
  const minutes = Math.max(0, (end - start) / 60_000);
  const segments = segmentRows(rows);
  const healthy = rows.filter((r) => r.health?.status === "healthy").length;
  const errors = rows.filter((r) => r.error).length;
  const deltas = counterDeltas(segments);
  const rate = (name: string) => minutes > 0 ? (deltas[name] / minutes) : 0;
  const latest = last.diagnostics;
  const latestDb = latest?.db;

  const lines = [
    `窗口：${first.ts} → ${last.ts}（${minutes.toFixed(1)} 分钟，${rows.length} 条）`,
    `状态：healthy ${healthy}/${rows.length}，error ${errors}，重启段 ${segments.length}`,
    `最新：pid ${last.pid ?? "-"}，RSS ${last.rss_kb ? formatBytes(last.rss_kb * 1024) : "-"}，`
      + `热缓存 ${latest?.hot_cache?.frame_entries ?? "-"} 条 / ${latest?.hot_cache?.estimated_total_bytes !== undefined ? formatBytes(latest.hot_cache.estimated_total_bytes) : "-"}`,
    `数据库：读池 ${latestDb?.read_pool?.open ?? "-"}/${latestDb?.read_pool?.max ?? "-"}，`
      + `写池 ${latestDb?.write_pool?.open ?? "-"}/${latestDb?.write_pool?.max ?? "-"}，`
      + `cache_size ${latestDb?.cache_size_raw ?? "-"} ${latestDb?.cache_size_unit ?? ""}，`
      + `PRAGMA 错误 ${latestDb?.cache_size_error ?? "无"}`,
    "增量（本窗口）：",
    `  合成：prepares +${deltas.prepares}，prepared_frames +${deltas.prepared_frames}，`
      + `capture_renders +${deltas.capture_renders}，probe_renders +${deltas.probe_renders}`,
    `  分配：render_bytes +${formatBytes(deltas.render_bytes)}（${formatBytes(rate("render_bytes"))}/min），`
      + `prepare_bytes +${formatBytes(deltas.prepare_bytes)}（${formatBytes(rate("prepare_bytes"))}/min）`,
    `  restore：reuses +${deltas.restore_reuses}，skips +${deltas.restore_skips}，`
      + `layer_clones +${deltas.restore_layer_clones}，coverage_clones +${deltas.coverage_clones}`,
    `  采集：frames_captured +${deltas.frames_captured}，frames_db_written +${deltas.frames_db_written}，`
      + `dedup +${deltas.dedup_skips}，dropped +${deltas.frames_dropped}，silent_loss +${deltas.silent_loss}`,
    "口径：计数为进程内累计的分配/复制量，不是驻留内存；不同重启段分别差分；无 A/B 不宣称收益。",
  ];
  return lines.join("\n");
}

function main(): void {
  const options = parseArgs(process.argv.slice(2));
  const cutoff = new Date(Date.now() - options.hours * 3_600_000);
  const rows = filterRows(loadRows(options), cutoff);
  console.log(summarize(rows));
  if (rows.length === 0) process.exitCode = 1;
}

if (import.meta.main) {
  try { main(); } catch (error) { console.error(String(error)); process.exitCode = 1; }
}