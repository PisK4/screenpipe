// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { readFileSync, realpathSync, statSync } from "node:fs";
import { join } from "node:path";
import { authHeaders, postJson, type LocalApiConfig } from "../helpers/api-utils.js";

export function validateF9Storage(root: string): string {
  if (realpathSync(root) !== root) throw new Error("F9 blocked: 隔离根经符号链接");
  const manifestPath = join(root, "storage.json");
  if (realpathSync(manifestPath) !== manifestPath || !statSync(manifestPath).isFile()) {
    throw new Error("F9 blocked: 存储清单不是隔离根内的普通文件");
  }
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (manifest?.format !== 1 || manifest.mode !== "hybrid-parquet-v1"
    || typeof manifest.generation !== "string" || !uuid.test(manifest.generation)
    || typeof manifest.database_id !== "string" || !uuid.test(manifest.database_id)
    || manifest.index !== `storage/${manifest.generation}/index.sqlite`) {
    throw new Error("F9 blocked: 存储清单格式或索引路径不匹配");
  }
  const database = join(root, manifest.index);
  if (realpathSync(database) !== database || !statSync(database).isFile()) {
    throw new Error("F9 blocked: 隔离索引不存在或经符号链接");
  }
  return manifest.index;
}

export async function readF9CaptureCounts(
  config: LocalApiConfig,
  expectedPort: number,
  append: (entry: Record<string, unknown>) => void,
): Promise<Array<{ frames: number; audio_chunks: number; ui_events: number }>> {
  if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535
    || [3030, 11435].includes(config.port) || config.port !== expectedPort
    || (config.auth_enabled && !config.key)) {
    throw new Error("F9 blocked: 只读查询的隔离端口或认证不匹配");
  }
  // 活库由 App 独占；固定聚合沿既有连接读取，不通过外部 sqlite3 绕过锁。
  const queries = [
    "SELECT count(*) AS n FROM sqlite_master WHERE type='table' AND name IN ('frames','audio_chunks','ui_events');",
    "SELECT (SELECT count(*) FROM frames) AS frames, (SELECT count(*) FROM audio_chunks) AS audio_chunks, (SELECT count(*) FROM ui_events) AS ui_events;",
  ];
  let counts: Array<{ frames: number; audio_chunks: number; ui_events: number }> = [];
  for (const [index, query] of queries.entries()) {
    const response = await postJson(`http://127.0.0.1:${config.port}/raw_sql`, { query }, authHeaders(config.key));
    append({ query: index === 0 ? "capture-tables" : "capture-counts", status: response.status, body: response.body, error: response.error });
    if (!response.ok) throw new Error(`F9 blocked: 零采集只读查询失败 status=${response.status}`);
    const rows = response.body;
    if (!Array.isArray(rows) || rows.length !== 1 || !rows[0] || typeof rows[0] !== "object") {
      throw new Error("F9 blocked: 零采集查询没有返回单行对象");
    }
    if (index === 0) {
      if (rows[0].n !== 3) throw new Error("F9 blocked: 隔离库缺少采集表，无法证明零采集");
    } else {
      if (Object.keys(rows[0]).length !== 3 || !["frames", "audio_chunks", "ui_events"].every(key => rows[0][key] === 0)) {
        throw new Error("F9 blocked: 采集计数非零或缺失");
      }
      counts = rows;
    }
  }
  return counts;
}

export async function finishF9Probe(
  steps: Array<{ phase: string; run: () => Promise<unknown> }>,
  blocked: (phase: string, error: unknown) => void,
  failure?: { error: unknown },
): Promise<void> {
  let firstFailure = failure;
  for (const step of steps) {
    try {
      await step.run();
    } catch (error) {
      firstFailure ??= { error };
      blocked(step.phase, error);
    }
  }
  if (firstFailure) throw firstFailure.error;
}

export function checkF9Screenshot(png: Buffer, sizePx: { width: number; height: number }): { width: number; height: number } {
  if (png.length <= 1000 || png.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a"
    || png.readUInt32BE(8) !== 13 || png.toString("ascii", 12, 16) !== "IHDR") {
    throw new Error("F9 blocked: 窗口图不是完整 PNG 证据");
  }
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  if (width !== sizePx.width || height !== sizePx.height) {
    throw new Error(`F9 blocked: 窗口图 ${width}x${height} 与原生物理尺寸 ${sizePx.width}x${sizePx.height} 不符`);
  }
  return { width, height };
}
