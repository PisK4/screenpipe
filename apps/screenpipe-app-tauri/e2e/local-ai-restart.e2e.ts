// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

// Q3 的进程级验收。WDIO worker 不持有 App 的 ChildProcess；重启矩阵单独运行。
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  assertAppPortsAvailable, assertDesktopLocalAiLaunchAllowed, assertInsideRunDataRoot,
  assertOwnedAppPort, E2E_DATA_DIR, E2E_PI_AGENT_DIR, E2E_RUN_ID, E2E_SEED_FLAGS,
  FOCUS_PORT, LOCAL_API_PORT, prepareE2ERun, restartOwnedApp, startApp,
  stopApp, waitForOwnedAppPort, WEBDRIVER_PORT,
} from "./helpers/app-launcher.js";
import { readDesktopGatewaySink, startDesktopGatewaySink } from "./helpers/desktop-local-ai.js";
import { prompt } from "../lib/default-ai-preset.json";

type Json = Record<string, unknown>;
type Frame = { frame_id: number; timestamp: string };
const storeFile = join(E2E_DATA_DIR, "store.bin");
const driver = `http://127.0.0.1:${WEBDRIVER_PORT}`;
const api = `http://127.0.0.1:${LOCAL_API_PORT}`;
const defaultPreset = {
  id: "local-ai", prompt, provider: "custom", acpAgent: null, url: "", model: "", apiKey: null,
  defaultPreset: true, enterpriseManaged: false, connectionId: null, maxContextChars: 128000, maxTokens: 4096,
};
const stableSettings = { keepSearchAvailableAfterQuit: false, enhancedAI: false, autoUpdate: false, uiLocale: "en" };
let session: string | undefined;
let apiKey: string | undefined;
let anchor: Frame;
let pid = 0;

async function json<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(url, { ...options, redirect: "error", signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`${options.method ?? "GET"} ${new URL(url).pathname}: HTTP ${response.status}`);
  return await response.json() as T;
}

async function wd<T>(path: string, body?: object, method = body ? "POST" : "GET"): Promise<T> {
  assertOwnedAppPort(WEBDRIVER_PORT);
  const result = await json<{ value: T; sessionId?: string }>(`${driver}${path}`, {
    method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined,
  });
  return result.value;
}

async function invoke<T>(command: string, args: object = {}): Promise<T> {
  const result = await wd<{ ok: boolean; value: T }>(`/session/${session}/execute/async`, {
    script: `const [command, params, done] = arguments;
      window.__TAURI_INTERNALS__.invoke(command, params)
        .then(value => done({ ok: true, value }), () => done({ ok: false }));`,
    args: [command, args],
  });
  assert(result?.ok, `${command}: IPC failed`);
  return result.value;
}

async function closeSession(): Promise<void> {
  if (!session) return;
  const closing = session;
  session = undefined;
  await wd(`/session/${closing}`, undefined, "DELETE");
}

async function settingsRid(): Promise<number> {
  const rid = await invoke<number | null>("plugin:store|get_store", { path: storeFile });
  assert(Number.isInteger(rid), "本轮 settings store 未加载");
  return rid!;
}

async function settings(): Promise<Json> {
  const [value, exists] = await invoke<[Json, boolean]>("plugin:store|get", { rid: await settingsRid(), key: "settings" });
  assert(exists && value, "本轮 settings 缺失");
  return value;
}

async function save(patch: Json): Promise<void> {
  const rid = await settingsRid();
  await invoke("plugin:store|set", { rid, key: "settings", value: { ...await settings(), ...patch } });
  await invoke("plugin:store|save", { rid });
  await invoke("reencrypt_store");
}

async function history<T>(path: string): Promise<T> {
  assertOwnedAppPort(LOCAL_API_PORT);
  assert(apiKey, "本轮 API key 未解析");
  return json<T>(`${api}${path}`, { headers: { Authorization: `Bearer ${apiKey}` } });
}

async function open(label: string): Promise<void> {
  const nextPid = assertOwnedAppPort(WEBDRIVER_PORT);
  assert.notEqual(nextPid, pid, "重启必须换 App PID");
  assert.equal(await waitForOwnedAppPort(FOCUS_PORT), nextPid);
  assert.equal(await waitForOwnedAppPort(LOCAL_API_PORT), nextPid);
  pid = nextPid;
  const created = await wd<{ sessionId: string }>("/session", { capabilities: { alwaysMatch: { browserName: "chrome" }, firstMatch: [{}] } });
  assert(/^[\w-]+$/.test(created?.sessionId ?? ""), "WebDriver 未返回有效 sessionId");
  session = created.sessionId;
  assert((await wd<string[]>(`/session/${session}/window/handles`)).includes("home"), "Home 未启动");
  await wd(`/session/${session}/window`, { handle: "home" });
  for (const command of ["get_screenpipe_base_dir", "get_active_data_dir"]) {
    assert(realpathSync(await invoke<string>(command)) === realpathSync(E2E_DATA_DIR), `${command} 不在本轮数据根`);
  }
  assertInsideRunDataRoot(storeFile);
  assert(await invoke("get_env", { name: "SCREENPIPE_PI_AGENT_DIR" }) === E2E_PI_AGENT_DIR, "Pi 路径不符");
  assert(await invoke("get_env", { name: "SCREENPIPE_STARTUP_AUTHENTICATION_STATUS" }) === "not_required", "本地版仍需要产品账号");
  const config = await invoke<{ port: number; key: string | null; auth_enabled: boolean }>("get_local_api_config");
  assert(config.port === LOCAL_API_PORT && config.auth_enabled && config.key, "隔离 API 端口或认证不正确");
  assert(!apiKey || config.key === apiKey, "本机 API 凭据在重启后改变");
  apiKey = config.key;
  const unauthenticated = await fetch(`${api}/search?limit=1`, { redirect: "error", signal: AbortSignal.timeout(5_000) });
  assert([401, 403].includes(unauthenticated.status), "未认证查询没有被拒绝");
  const user = (await settings()).user as { token?: string } | undefined;
  assert(!user?.token, "隔离实例携带产品令牌");
  const ledger = await readDesktopGatewaySink();
  assert.equal(ledger.requests.length, 0);
  console.log(`[e2e] ${label}: pid=${pid}; ports=${WEBDRIVER_PORT}/${FOCUS_PORT}/${LOCAL_API_PORT}; hosted=${ledger.requests.length}; seq=${ledger.seq}`);
}

function graph(value: Json): Json {
  return Object.fromEntries(["aiPresets", "aiConnections", ...Object.keys(stableSettings)].map((key) => [key, value[key]]));
}

function assertGraph(label: string, actual: Json, expected: Json): void {
  // 断言完整图而不把凭据和值写进失败日志。
  for (const key of Object.keys(expected)) {
    try { assert.deepStrictEqual(actual[key], expected[key]); }
    catch { throw new Error(`${label}: ${key} 与预期不符`); }
  }
}

function seedMissingList(): void {
  // 仅在旧 App 已退出后模拟未有 last-good 的旧安装；保留本轮原文件供复查。
  const file = assertInsideRunDataRoot(storeFile);
  const doc = JSON.parse(readFileSync(file, "utf8")) as { settings: Json };
  assert(doc.settings?.keepSearchAvailableAfterQuit === false, "回填夹具未保存正常退出偏好");
  const archive = assertInsideRunDataRoot(join(E2E_DATA_DIR, "backfill-before"));
  mkdirSync(archive);
  for (const name of ["store.bin", "store.bin.last-good", "store.bin.last-good.prev"]) {
    const path = assertInsideRunDataRoot(join(E2E_DATA_DIR, name));
    if (existsSync(path)) renameSync(path, join(archive, name));
  }
  delete doc.settings.aiPresets;
  delete doc.settings.aiConnections;
  writeFileSync(file, JSON.stringify(doc), { mode: 0o600, flag: "wx" });
}

async function restart(label: string, mode: "normal" | "abnormal", afterExit?: () => void): Promise<void> {
  await closeSession();
  await restartOwnedApp(mode, afterExit);
  await open(`${label}/${mode}`);
  assert.deepStrictEqual(
    { frame_id: Number((await history<{ frame_id: number; timestamp: string }>(`/frames/${anchor.frame_id}/metadata`)).frame_id), timestamp: anchor.timestamp },
    anchor,
    "旧合成历史不可读",
  );
}

function connection(id: string) {
  return { id, vendor: "", name: id, protocol: "openai-completions", endpoint: "http://127.0.0.1:1/v1",
    apiKey: "synthetic-restart-provider-key", createdAt: null, models: [
      { id: "fixture-model", enabled: true, maxTokens: null, maxContextChars: null, supportsImages: false, source: "manual" },
    ] };
}

async function run(): Promise<void> {
  assert(process.platform === "darwin" && process.env.SCREENPIPE_E2E_DESKTOP_LOCAL_AI === "true" &&
    process.env.SCREENPIPE_E2E_LOCAL_AI_CAPTURE !== "true", "仅支持 macOS 桌面 no-recording lane");
  assertDesktopLocalAiLaunchAllowed();
  assert(!process.env.SCREENPIPE_SKIP_ONBOARDING, "本地版矩阵不得设置 SCREENPIPE_SKIP_ONBOARDING");
  assert(E2E_SEED_FLAGS.split(",").sort().join(",") === "no-recording,onboarding,search-fixture", "需要 Q3 的 search-fixture seeds");
  assert(!existsSync(E2E_DATA_DIR), "重启矩阵需要全新且未写入的 data 目录");
  assertAppPortsAvailable();
  prepareE2ERun(false);
  const sink = await startDesktopGatewaySink();
  process.env.SCREENPIPE_E2E_AI_GATEWAY_URL = sink.baseUrl;
  try {
    await startApp(WEBDRIVER_PORT, { preserveData: true });
    await open("fresh");
    const initial = { aiPresets: [defaultPreset], aiConnections: [] };
    assertGraph("初装", await settings(), initial);
    const rows = await history<{ data: { content: Frame & { text: string } }[] }>("/search?content_type=ocr&q=vector&limit=50");
  const existing = rows.data.find((row) => row.content.text === "vector search result number 11")?.content;
    assert(existing && Number.isInteger(existing.frame_id) && existing.frame_id > 0 && Number.isFinite(Date.parse(existing.timestamp)), "缺少可读的合成历史");
    anchor = { frame_id: existing.frame_id, timestamp: existing.timestamp };
    await save(stableSettings);
    await restart("回填", "normal", seedMissingList);
    assertGraph("回填", graph(await settings()), { ...initial, ...stableSettings });

    const first = connection("conn:restart-local");
    const second = connection("conn:restart-other");
    const bound = { ...defaultPreset, id: "local-bound", connectionId: first.id, model: "fixture-model", prompt: "Keep the synthetic role.", maxTokens: 64 };
    const { provider: _, ...missingProvider } = { ...bound, id: "legacy-missing", connectionId: second.id, defaultPreset: false };
    for (const [label, expected] of [
      ["未配置", { ...initial, ...stableSettings }],
      ["已配置", { aiPresets: [bound], aiConnections: [first], ...stableSettings }],
      ["多预设", { aiPresets: [{ ...bound, provider: "legacy-unknown" }, missingProvider], aiConnections: [first, second], ...stableSettings }],
    ] as const) {
      await save(expected);
      const baseline = graph(await settings());
      assertGraph(`${label}/保存`, baseline, expected);
      for (const mode of ["normal", "abnormal"] as const) {
        await restart(label, mode);
        assertGraph(`${label}/${mode}`, graph(await settings()), baseline);
      }
    }
    const final = await readDesktopGatewaySink();
    assert.equal(final.requests.length, 0);
    const result = { runId: E2E_RUN_ID, restarts: 7, hostedRequests: 0, history: anchor };
    writeFileSync(assertInsideRunDataRoot(join(E2E_DATA_DIR, "local-ai-restart-results.json")), JSON.stringify(result, null, 2), { flag: "wx" });
    console.log("[e2e] restart matrix passed", result);
  } finally {
    try { await closeSession(); }
    finally {
      try { await stopApp(); }
      finally { await sink.dispose(); }
    }
  }
}

await run();
