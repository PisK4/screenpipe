// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
export const F9_SPEC = "e2e/specs/zzz-sdd008-f9-browser-focus.spec.ts";

export function createF9FocusRun(
  appRoot: string,
  inherited: NodeJS.ProcessEnv,
  ports: number[] = [3065, 11540, 4452],
): { cwd: string; command: string[]; env: NodeJS.ProcessEnv } {
  if (ports.length !== 3 || new Set(ports).size !== 3 || ports.some(
    port => !Number.isInteger(port) || port < 1 || port > 65535 || [3030, 11435].includes(port),
  )) throw new Error("F9 端口必须互异、有效且避开正式实例");

  const env = { ...inherited };
  for (const key of Object.keys(env)) {
    if (key.startsWith("SCREENPIPE_") || /(_API_KEY|_AUTH_TOKEN|_ACCESS_TOKEN)$/.test(key)
      || ["CI", "RECORD_VIDEO", "TAURI_WEBDRIVER_PORT", "PI_AGENT_DIR"].includes(key)) delete env[key];
  }
  const runId = `f9-${randomUUID()}`;
  const dataDir = resolve(realpathSync(tmpdir()), `screenpipe-f9-focus-${runId}`);
  if (existsSync(dataDir)) throw new Error("F9 只接受全新的隔离数据根");
  Object.assign(env, {
    SCREENPIPE_E2E_RUN_ID: runId,
    SCREENPIPE_E2E_DATA_DIR: dataDir,
    SCREENPIPE_E2E_SEED: "onboarding,no-recording,no-capture",
    SCREENPIPE_E2E_F9_FOCUS: "1",
    // F9 要投递真实按键并读取系统前台 PID；这是 e2e 文档化的整轮激活 opt-in，
    // 不改变产品策略（正式构建恒为允许激活），也不放宽 helper 的前台守卫。
    SCREENPIPE_E2E_ALLOW_ACTIVATION: "1",
    SCREENPIPE_E2E_PERSIST_APP_LOGS: "true",
    SCREENPIPE_LOCAL_EDITION: "1",
    SCREENPIPE_I18N_MODE: "cached",
    SCREENPIPE_PORT: String(ports[0]),
    SCREENPIPE_FOCUS_PORT: String(ports[1]),
    SCREENPIPE_E2E_WEBDRIVER_PORT: String(ports[2]),
  });
  return {
    cwd: resolve(appRoot),
    command: ["run", "test:e2e", "--", "--spec", F9_SPEC],
    env,
  };
}

// e2e tsconfig 未引入 Bun 类型；保留 Bun 的 main 判定同时避免新增类型诊断。
const isMain = (import.meta as ImportMeta & { main?: boolean }).main === true;
if (isMain) {
  if (process.platform !== "darwin") throw new Error("F9 原生焦点 fixture 仅支持 macOS");
  const appRoot = resolve(__dirname, "../..");
  const run = createF9FocusRun(appRoot, process.env);
  console.log(`F9 run=${run.env.SCREENPIPE_E2E_RUN_ID} data=${run.env.SCREENPIPE_E2E_DATA_DIR}`);
  const child = spawn("bun", run.command, { cwd: run.cwd, env: run.env, stdio: "inherit" });
  child.on("error", error => { console.error(error); process.exitCode = 1; });
  child.on("exit", (code, signal) => { process.exitCode = code ?? (signal ? 1 : 0); });
}