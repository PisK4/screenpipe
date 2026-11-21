// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { afterEach, describe, expect, spyOn, test } from "bun:test";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { checkF9Screenshot, finishF9Probe, readF9CaptureCounts, validateF9Storage } from "./f9-focus-checks.js";

const roots: string[] = [];
const generation = "a5af172b-3fa0-4a9c-bd60-de1e2994830d";
const index = `storage/${generation}/index.sqlite`;
const manifest = { format: 1, mode: "hybrid-parquet-v1", database_id: generation, generation, index };
const config = { port: 3065, auth_enabled: true, key: "f9-synthetic-key" };
const zeroCounts = [{ frames: 0, audio_chunks: 0, ui_events: 0 }];
const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const fetchMock = () => spyOn(globalThis, "fetch");
let mockedFetch: ReturnType<typeof fetchMock> | undefined;

function storage(overrides = {}): string {
  const root = mkdtempSync(join(realpathSync(tmpdir()), "f9-checks-test-"));
  roots.push(root);
  mkdirSync(dirname(join(root, index)), { recursive: true });
  writeFileSync(join(root, index), "synthetic index path; not a SQLite connection");
  writeFileSync(join(root, "storage.json"), JSON.stringify({ ...manifest, ...overrides }));
  return root;
}

afterEach(() => {
  mockedFetch?.mockRestore();
  mockedFetch = undefined;
  for (const root of roots.splice(0)) rmSync(root, { recursive: true });
});

describe("F9 当前存储与零采集证据", () => {
  test("只解析当前 run 的 hybrid 清单，不打开活库", () => {
    const root = storage();
    expect(validateF9Storage(root)).toBe(index);
  });

  test("拒绝越界、非当前 generation、错误格式和缺失清单", () => {
    for (const override of [
      { index: "../db.sqlite" }, { index: "/tmp/db.sqlite" },
      { index: "storage/other/index.sqlite" }, { generation: "../outside" },
      { database_id: "invalid" }, { format: 2 }, { mode: "legacy" },
    ]) expect(() => validateF9Storage(storage(override))).toThrow();
    const root = storage();
    rmSync(join(root, "storage.json"));
    expect(() => validateF9Storage(root)).toThrow();
  });

  test("拒绝清单、索引或数据根符号链接，即使链接目标在 run 内", () => {
    for (const name of ["storage.json", index]) {
      const root = storage();
      const target = join(root, "original-file");
      writeFileSync(target, name === "storage.json" ? JSON.stringify(manifest) : "synthetic index");
      rmSync(join(root, name));
      symlinkSync(target, join(root, name));
      expect(() => validateF9Storage(root)).toThrow();
    }
    const root = storage();
    const link = join(storage(), "linked-root");
    symlinkSync(root, link);
    expect(() => validateF9Storage(link)).toThrow();
  });

  test("只向精确隔离端口发送两条固定只读查询，并保留响应证据", async () => {
    mockedFetch = fetchMock().mockResolvedValueOnce(response([{ n: 3 }])).mockResolvedValueOnce(response(zeroCounts));
    const evidence: unknown[] = [];
    expect(await readF9CaptureCounts(config, 3065, entry => evidence.push(entry))).toEqual(zeroCounts);
    expect(evidence).toHaveLength(2);
    expect(mockedFetch).toHaveBeenCalledTimes(2);
    for (const [url, init] of mockedFetch.mock.calls) {
      expect(url).toBe("http://127.0.0.1:3065/raw_sql");
      expect(init?.method).toBe("POST");
      expect(init?.headers).toEqual({ "Content-Type": "application/json", Authorization: "Bearer f9-synthetic-key" });
      expect(JSON.parse(init?.body as string).query).toStartWith("SELECT ");
    }
  });

  test("拒绝正式端口、端口错配、非法端口和缺少认证，不发请求", async () => {
    mockedFetch = fetchMock();
    for (const [candidate, expectedPort] of [
      [{ ...config, port: 3030 }, 3030], [config, 3066], [{ ...config, port: 0 }, 0],
      [{ ...config, key: null }, 3065],
    ] as const) await expect(readF9CaptureCounts(candidate, expectedPort, () => {})).rejects.toThrow();
    expect(mockedFetch).not.toHaveBeenCalled();
  });

  test("本地未启用认证时不虚构 key，仍要求零计数", async () => {
    mockedFetch = fetchMock().mockResolvedValueOnce(response([{ n: 3 }])).mockResolvedValueOnce(response(zeroCounts));
    await readF9CaptureCounts({ ...config, auth_enabled: false, key: null }, 3065, () => {});
    expect(mockedFetch.mock.calls[0][1]?.headers).toEqual({ "Content-Type": "application/json" });
  });

  test("API 拒绝、缺表、非零或畸形计数都不能当作零采集", async () => {
    for (const replies of [
      [response({ code: "history_access_limited" }, 403)],
      [response({ error: "unavailable" }, 503)],
      [response([{ n: 2 }])], [response({ n: 3 })],
      [response([{ n: 3 }]), response({ error: "query failed" }, 400)],
      [response([{ n: 3 }]), response([{ frames: 1, audio_chunks: 0, ui_events: 0 }])],
      [response([{ n: 3 }]), response([{ frames: 0, audio_chunks: 0 }])],
      [response([{ n: 3 }]), response([{ frames: "0", audio_chunks: 0, ui_events: 0 }])],
    ]) {
      mockedFetch = fetchMock();
      for (const reply of replies) mockedFetch.mockResolvedValueOnce(reply);
      const evidence: unknown[] = [];
      await expect(readF9CaptureCounts(config, 3065, entry => evidence.push(entry))).rejects.toThrow();
      expect(evidence).toHaveLength(replies.length);
      expect(mockedFetch).toHaveBeenCalledTimes(replies.length);
      mockedFetch.mockRestore();
    }
  });
});

describe("F9 收尾与窗口图证据", () => {
  test("收尾失败仍执行后续清理，并保留主流程原异常", async () => {
    const original = new Error("main blocked");
    const phases: string[] = [];
    const blocked: string[] = [];
    await expect(finishF9Probe([
      { phase: "counts", run: async () => { phases.push("counts"); throw new Error("session closed"); } },
      { phase: "close-tab", run: async () => { phases.push("close-tab"); throw new Error("tab gone"); } },
      { phase: "restore", run: async () => { phases.push("restore"); } },
    ], phase => blocked.push(phase), { error: original })).rejects.toBe(original);
    expect(phases).toEqual(["counts", "close-tab", "restore"]);
    expect(blocked).toEqual(["counts", "close-tab"]);
  });

  test("主流程成功但收尾失败必须拒绝；全成功才返回", async () => {
    const cleanupError = new Error("cleanup blocked");
    const blocked: string[] = [];
    await expect(finishF9Probe([{ phase: "restore", run: async () => { throw cleanupError; } }], phase => blocked.push(phase))).rejects.toBe(cleanupError);
    expect(blocked).toEqual(["restore"]);
    await finishF9Probe([{ phase: "restore", run: async () => {} }], () => { throw new Error("unexpected blocked"); });
  });

  test("PNG 尺寸直接比对原生物理像素，不再次乘 scaleFactor", () => {
    const png = Buffer.alloc(1200);
    Buffer.from("89504e470d0a1a0a", "hex").copy(png);
    png.writeUInt32BE(13, 8);
    png.write("IHDR", 12);
    png.writeUInt32BE(2200, 16);
    png.writeUInt32BE(1600, 20);
    expect(checkF9Screenshot(png, { width: 2200, height: 1600 })).toEqual({ width: 2200, height: 1600 });
    expect(() => checkF9Screenshot(png, { width: 1100, height: 800 })).toThrow();
    expect(() => checkF9Screenshot(Buffer.alloc(1200), { width: 2200, height: 1600 })).toThrow();
    expect(() => checkF9Screenshot(png.subarray(0, 20), { width: 2200, height: 1600 })).toThrow();
  });
});
