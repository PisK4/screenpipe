// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

// 仅连接显式指定的隔离 E2E App；本脚本不创建账号、不授权系统权限，也不停止进程。
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(process.env.SCREENPIPE_ACCEPTANCE_ROOT ?? "");
assert(root.startsWith(resolve(import.meta.dirname, "results/local-edition-")), "必须使用本轮专属结果目录");
const api = "http://127.0.0.1:3171";
const control = "http://127.0.0.1:11771";
const driver = "http://127.0.0.1:4471";
const key = readFileSync(join(root, ".api-key"), "utf8").trim();
assert(key, "隔离 API key 不得为空");
const phase = process.env.SCREENPIPE_ACCEPTANCE_PHASE ?? "initial";
assert(["initial", "restart", "crash-recovery"].includes(phase));
const headers = { "Content-Type": "application/json", Authorization: `Bearer ${key}` };
const results: Array<{ check: string; status: string; detail?: unknown }> = [];
function pass(check: string, detail?: unknown) {
  results.push({ check, status: "passed", ...(detail === undefined ? {} : { detail }) });
  console.log(`PASS ${check}${detail === undefined ? "" : ` ${JSON.stringify(detail)}`}`);
}
async function json(base: string, path: string, body?: unknown, method = body === undefined ? "GET" : "POST"): Promise<any> {
  const response = await fetch(base + path, {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(45_000),
  });
  assert(response.ok, `${method} ${path}: HTTP ${response.status}`);
  const value = await response.json() as any;
  assert(!value.error, `${method} ${path}: ${value.error}`);
  return value;
}
let session = "";
async function wd(path: string, body?: unknown, method?: string) {
  return (await json(driver, `/session${session}${path}`, body, method)).value;
}
async function invoke(command: string, args: object = {}) {
  const result = await wd("/execute/async", {
    script: `const done = arguments[arguments.length - 1]; window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]).then(value => done({ok:true,value})).catch(error => done({ok:false,error:String(error)}));`,
    args: [command, args],
  });
  assert(result.ok, `${command}: ${result.error}`);
  return result.value;
}
async function screenshot(name: string) {
  writeFileSync(join(root, `${name}.png`), Buffer.from(await wd("/screenshot"), "base64"));
}
async function pipes() {
  const response = await json(api, "/pipes");
  return response.data.filter((pipe: any) => pipe.config.name.startsWith("local-acceptance-"));
}
async function health() {
  return json(api, "/health");
}
async function waitFor(predicate: () => Promise<boolean>, timeout = 30_000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (await predicate()) return true;
    await Bun.sleep(1000);
  }
  return false;
}
async function install(index: number) {
  const source = join(root, `local-acceptance-${index}.md`);
  writeFileSync(source, `---\nschedule: every 1h\nenabled: false\n---\n本地版数量限制验收，不执行 Agent。\n`);
  const result = await json(api, "/pipes/install", { source });
  assert(result.success, `Pipe ${index} 安装失败`);
}
try {
  const state = await json(control, "/e2e/search-only/state");
  assert.equal(state.pid, Number(process.env.SCREENPIPE_ACCEPTANCE_PID), "实例 PID 必须匹配本轮测试进程");
  const created = await wd("", { capabilities: { alwaysMatch: { browserName: "chrome" }, firstMatch: [{}] } });
  session = `/${created.sessionId}`;
  const handles: string[] = await wd("/window/handles");
  assert(handles.includes("home"));
  await wd("/window", { handle: "home" });
  assert.equal(await invoke("get_env", { name: "SCREENPIPE_DATA_DIR" }), join(root, "data"));
  assert.equal(await invoke("get_env", { name: "SCREENPIPE_STARTUP_AUTHENTICATION_STATUS" }), "not_required");
  assert.equal(await invoke("is_enterprise_build_cmd"), false);
  assert.equal(await invoke("is_history_access_restricted"), false);
  const permissions = await invoke("do_permissions_check", { initialCheck: false });
  pass("无账号启动与本地个人模式", { pid: state.pid, permissions });
  await screenshot(`${phase}-home`);

  const apiConfig = await invoke("get_local_api_config");
  assert.equal(apiConfig.port, 3171);
  assert.equal(apiConfig.auth_enabled, true);
  assert(apiConfig.key === key, "测试实例 API key 必须一致");
  const unauthorized = await fetch(`${api}/search?limit=1`, { signal: AbortSignal.timeout(5000) });
  assert([401, 403].includes(unauthorized.status));
  await json(api, "/health");
  pass("API 认证独立于产品账号", { unauthenticatedStatus: unauthorized.status });

  if (phase === "initial") {
    for (const index of [1, 2, 3]) await install(index);
    await invoke("set_cloud_token", { token: null });
    await install(4);
  }
  const installed = await pipes();
  assert.equal(installed.length, 4);
  assert(installed.every((pipe: any) => pipe.config.enabled === false && !pipe.is_running && !pipe.last_error));
  pass("4 个自定义 Pipe 安装、令牌清除与磁盘重载", { count: installed.length });
  await wd("/execute/sync", {
    script: "document.querySelector('[data-testid=nav-pipes]')?.click(); return true;", args: [],
  });
  await Bun.sleep(1500);
  await screenshot(`${phase}-pipes`);

  const fixturePath = join(root, "history-fixture.json");
  if (phase === "initial") {
    const image = join(root, "initial-home.png");
    // 用测试 App 截图和合成时间／文本经 /add 进入现有 writer，不直接写 SQLite。
    assert(existsSync(image), "必须先保存本轮测试截图");
    const fixture = {
      marker: `localhistory${crypto.randomUUID().replaceAll("-", "")}`,
      timestamp: new Date(Date.now() - 49 * 3600_000).toISOString(),
    };
    const response = await json(api, "/add", {
      device_name: "local-acceptance-synthetic",
      content: { content_type: "frames", data: [{ file_path: image, timestamp: fixture.timestamp,
        app_name: "AcceptanceFixture", window_name: "Synthetic history, not real capture",
        ocr_results: [{ text: fixture.marker, text_json: "[]", ocr_engine: "fixture", focused: true }] }] },
    });
    assert(response.success);
    writeFileSync(fixturePath, JSON.stringify(fixture));
  }
  const fixture = JSON.parse(readFileSync(fixturePath, "utf8"));
  const start = new Date(Date.parse(fixture.timestamp) - 60_000).toISOString();
  const end = new Date(Date.parse(fixture.timestamp) + 60_000).toISOString();
  const query = new URLSearchParams({ q: fixture.marker, start_time: start, end_time: end, content_type: "ocr", limit: "5" });
  const history = await json(api, `/search?${query}`);
  const old = history.data.find((row: any) => row.content.text.includes(fixture.marker));
  assert(old, "49 小时合成历史必须经 HTTP 可读");
  assert(Date.parse(old.content.timestamp) < Date.now() - 24 * 3600_000);
  pass("HTTP 读取超过 24 小时的合成历史", { frameId: old.content.frame_id, timestamp: old.content.timestamp });

  const mcpRoot = resolve(import.meta.dirname, "../../../packages/screenpipe-mcp");
  const { Client } = await import(join(mcpRoot, "node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js"));
  const { StdioClientTransport } = await import(join(mcpRoot, "node_modules/@modelcontextprotocol/sdk/dist/esm/client/stdio.js"));
  mkdirSync(join(root, "mcp-home"), { recursive: true });
  const client = new Client({ name: "local-acceptance", version: "1" });
  const transport = new StdioClientTransport({
    command: "node", args: [join(mcpRoot, "dist/cli.js")], cwd: mcpRoot,
    env: { PATH: process.env.PATH ?? "", HOME: join(root, "mcp-home"),
      SCREENPIPE_LOCAL_API_URL: api, SCREENPIPE_LOCAL_API_KEY: key,
      SCREENPIPE_DATA_DIR: join(root, "data"), SCREENPIPE_DISABLE_TELEMETRY: "1" }, stderr: "pipe",
  });
  try {
    await client.connect(transport);
    const { tools } = await client.listTools();
    assert(tools.some((tool: any) => tool.name === "search-content"));
    const response = await client.callTool({ name: "search-content", arguments: {
      q: fixture.marker, content_type: "screen", start_time: start, end_time: end,
      limit: 5, include_frames: false, max_content_length: 0,
    } });
    assert(!response.isError && JSON.stringify(response.content).includes(fixture.marker));
    pass("真实 MCP stdio 读取同一旧历史", { tools: tools.length });
  } finally {
    await client.close();
    await transport.close();
  }

  const cliOutputPath = join(root, "cli-output.jsonl");
  const cli = process.env.SCREENPIPE_ACCEPTANCE_CLI_OUTPUT;
  if (cli && existsSync(cli)) {
    const rows = readFileSync(cli, "utf8").trim().split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line));
    assert(rows.some((row: any) => row.content.text.includes(fixture.marker)));
    pass("原生 CLI 读取同一旧历史（App 停止后执行）", { rows: rows.length });
  } else {
    results.push({ check: "原生 CLI 查询", status: "pending", detail: `需先停止 App，从干净目录运行官方 CLI，输出保存至 ${cliOutputPath}` });
  }

  const beforePause = await health();
  await invoke("stop_capture");
  assert.equal(await invoke("is_capture_paused"), true);
  await Bun.sleep(5000);
  const paused = await health();
  await Bun.sleep(3000);
  const settled = await health();
  assert.equal(settled.pipeline.frames_db_written, paused.pipeline.frames_db_written,
    "暂停并等待 writer drain 后不得继续新增持久帧");
  assert((await json(api, `/search?${query}`)).data.length > 0);
  await invoke("set_cloud_token", { token: null });
  assert.equal((await pipes()).length, 4);
  pass("显式暂停状态、历史仍可读且令牌刷新后 Pipe 保留", {
    framesWrittenBeforePause: beforePause.pipeline.frames_db_written,
    framesWrittenAfterDrain: paused.pipeline.frames_db_written,
  });
  if (beforePause.pipeline.frames_db_written > 0) {
    pass("真实采集暂停并 drain 后写入静止", { framesWritten: settled.pipeline.frames_db_written });
  } else {
    results.push({ check: "真实采集暂停并 drain 后写入静止", status: "blocked",
      detail: "暂停前 frames_db_written 已为 0；没有运行中的真实采集可供验证静止" });
  }
  const beforeResume = (await health()).pipeline.frames_db_written;
  await invoke("start_capture");
  assert.equal(await invoke("is_capture_paused"), false);
  const recordingBefore = await health();
  const resumedCapturePersisted = await waitFor(async () =>
    (await health()).pipeline.frames_db_written > recordingBefore.pipeline.frames_db_written);
  const resumed = await health();
  if (resumedCapturePersisted) {
    pass("恢复采集后新持久帧", { beforeResume, afterResume: resumed.pipeline.frames_db_written });
  } else {
    results.push({ check: "恢复采集后新持久帧", status: "blocked",
      detail: "30 秒内未观察到 frames_db_written 增长；查看实际系统权限与 capture 日志" });
  }

  if (phase === "initial") {
    results.push({ check: "正常重启与异常退出恢复", status: "pending", detail: "待外部 harness 在同一目录逐阶段启动" });
  }
} catch (error) {
  results.push({ check: "验收", status: "failed", detail: String(error) });
  throw error;
} finally {
  if (session) await wd("", undefined, "DELETE").catch(() => {});
  writeFileSync(join(root, `${phase}-results.json`), JSON.stringify(results, null, 2));
  // 2 表示验收未完成；权限阻塞或待验项目不能被 exit 0 误读为全部通过。
  if (results.some(result => result.status !== "passed") && !process.exitCode) process.exitCode = 2;
}
