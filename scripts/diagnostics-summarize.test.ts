// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { expect, test } from "bun:test";
import {
  counterDeltas, filterRows, formatBytes, parseArgs, parseLaunchctl, redactSecrets, segmentRows, summarize, type SampleRow,
} from "./diagnostics-summarize";

function row(ts: string, pid: number, engine: number, counters: { prepares: number; capture: number; frames: number; dropped: number }): SampleRow {
  return {
    ts,
    pid,
    rss_kb: 100,
    diagnostics: {
      hot_cache: { frame_entries: 1, estimated_total_bytes: 1000 },
      db: { read_pool: { open: 7, max: 27 }, write_pool: { open: 2, max: 8 }, cache_size_raw: -64000, cache_size_unit: "kib", cache_size_error: null },
      screenshot: { prepares: counters.prepares, prepared_frames: counters.prepares, capture_renders: counters.capture, render_bytes: 0, prepare_bytes: 0 },
    },
    health: {
      status: "healthy",
      engine_started_at: engine,
      frames_captured: counters.frames,
      frames_db_written: counters.frames,
      dedup_skips: 0,
      capture_attempts: counters.frames,
      frames_dropped: counters.dropped,
      silent_loss: 0,
    },
  };
}

test("按 PID 与 engine_started_at 分段，不跨重启拼计数", () => {
  const rows = [
    row("2026-11-18T10:00:00Z", 1, 100, { prepares: 10, capture: 1, frames: 5, dropped: 0 }),
    row("2026-11-18T10:05:00Z", 1, 100, { prepares: 20, capture: 2, frames: 8, dropped: 0 }),
    row("2026-11-18T10:10:00Z", 2, 200, { prepares: 5, capture: 1, frames: 1, dropped: 0 }),
    row("2026-11-18T10:15:00Z", 2, 200, { prepares: 15, capture: 3, frames: 4, dropped: 1 }),
  ];
  const segments = segmentRows(rows);
  expect(segments.length).toBe(2);
  const deltas = counterDeltas(segments);
  expect(deltas.prepares).toBe(10 + 10);
  expect(deltas.capture_renders).toBe(1 + 2);
  expect(deltas.frames_captured).toBe(3 + 3);
  expect(deltas.frames_dropped).toBe(1);
  const text = summarize(rows);
  expect(text).toContain("重启段 2");
  expect(text).toContain("silent_loss +0");
});

test("时间过滤与字节格式化", () => {
  const rows = [row("2026-11-18T10:00:00Z", 1, 100, { prepares: 1, capture: 0, frames: 0, dropped: 0 })];
  expect(filterRows(rows, new Date("2026-11-18T09:00:00Z")).length).toBe(1);
  expect(filterRows(rows, new Date("2026-11-18T11:00:00Z")).length).toBe(0);
  expect(formatBytes(512)).toBe("512 B");
  expect(formatBytes(2048)).toBe("2.0 KB");
  expect(formatBytes(5 * 1024 ** 2)).toBe("5.0 MB");
  expect(formatBytes(2 * 1024 ** 3)).toBe("2.0 GB");
});

test("参数与空数据", () => {
  const args = parseArgs([]);
  expect(args.hours).toBe(24);
  expect(args.port).toBe(3030);
  expect(args.report).toBe(false);
  expect(parseArgs(["--hours", "12", "--report"]).report).toBe(true);
  expect(summarize([])).toContain("没有可用");
});

test("解析 LaunchAgent 状态并脱敏日志", () => {
  const status = parseLaunchctl("\tstate = not running\n\truns = 3\n\tlast exit code = 0\n\trun interval = 300 seconds");
  expect(status).toEqual({ state: "not running", runs: 3, lastExit: 0, interval: 300 });
  expect(redactSecrets("key sp-abc123def and Bearer xyz.123")).toBe("key sp-*** and Bearer ***");
});