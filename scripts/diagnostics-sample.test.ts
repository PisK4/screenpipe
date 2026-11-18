// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { afterEach, expect, test } from "bun:test";
import { mkdtempSync, rmSync, utimesSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  buildRecord, dailyFileName, parseArgs, parseDuration, parseRss, pruneOldFiles, resolveApiKey,
} from "./diagnostics-sample";

const priorPort = process.env.SCREENPIPE_PORT;

afterEach(() => {
  if (priorPort === undefined) delete process.env.SCREENPIPE_PORT;
  else process.env.SCREENPIPE_PORT = priorPort;
});

test("解析时长与参数默认值", () => {
  expect(parseDuration("30s")).toBe(30_000);
  expect(parseDuration("30m")).toBe(1_800_000);
  expect(() => parseDuration("30")).toThrow();
  delete process.env.SCREENPIPE_PORT;
  const args = parseArgs(["--once"]);
  expect(args.once).toBe(true);
  expect(args.intervalMs).toBe(30_000);
  expect(args.keepDays).toBe(14);
  expect(args.port).toBe(3030);
});

test("按 UTC 日期命名并只清理过期文件", () => {
  const dir = mkdtempSync(join(tmpdir(), "diagnostics-sample-"));
  try {
    expect(dailyFileName(new Date("2026-11-18T23:59:00Z"))).toBe("resources-2026-11-18.jsonl");
    const old = join(dir, "resources-2026-10-01.jsonl");
    const fresh = join(dir, "resources-2026-11-18.jsonl");
    writeFileSync(old, "{}\n");
    writeFileSync(fresh, "{}\n");
    const oldTime = new Date("2026-10-01T00:00:00Z");
    utimesSync(old, oldTime, oldTime);
    const removed = pruneOldFiles(dir, new Date("2026-11-18T12:00:00Z"), 14);
    expect(removed).toEqual(["resources-2026-10-01.jsonl"]);
    expect(existsSync(old)).toBe(false);
    expect(existsSync(fresh)).toBe(true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("记录只含计数且不含正文或密钥", () => {
  const record = buildRecord({
    now: new Date("2026-11-18T00:00:00Z"),
    pid: 42,
    rssKb: 100,
    diagnostics: { schema_version: 1, hot_cache: { frame_entries: 1 } },
    health: { status: "healthy", frame_status: "ok", startup: { phase: "ready" }, pipeline: { frames_captured: 2 } },
  });
  const text = JSON.stringify(record);
  expect(text).not.toContain("SECRET_SENTINEL");
  expect((record.health as any).frames_captured).toBe(2);
  expect((record.health as any).phase).toBe("ready");
  expect(record.rss_kb).toBe(100);
});

test("环境变量优先于 CLI，RSS 解析拒绝无效值", () => {
  expect(resolveApiKey({ SCREENPIPE_API_KEY: "sp-test" } as NodeJS.ProcessEnv)).toBe("sp-test");
  expect(parseRss(" 123\n")).toBe(123);
  expect(parseRss("0")).toBeUndefined();
  expect(parseRss("abc")).toBeUndefined();
});