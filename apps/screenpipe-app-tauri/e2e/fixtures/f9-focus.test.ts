// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { createF9FocusRun, F9_SPEC } from "./f9-focus.js";

const appRoot = resolve(import.meta.dir, "../..");

describe("F9 原生焦点专用启动配置", () => {
  test("精确固定无采集 seeds 和本地版，不在导入或配置阶段启动 App", () => {
    const run = createF9FocusRun(appRoot, {});
    expect(run.env.SCREENPIPE_E2E_SEED).toBe("onboarding,no-recording,no-capture");
    expect(run.env.SCREENPIPE_LOCAL_EDITION).toBe("1");
    expect(run.env.SCREENPIPE_I18N_MODE).toBe("cached");
    expect(run.env.SCREENPIPE_E2E_F9_FOCUS).toBe("1");
    expect(run.env.SCREENPIPE_E2E_ALLOW_ACTIVATION).toBe("1");
    expect(run.env.SCREENPIPE_E2E_PERSIST_APP_LOGS).toBe("true");
    expect(run.command).toEqual(["run", "test:e2e", "--", "--spec", F9_SPEC]);
    expect(existsSync(run.env.SCREENPIPE_E2E_DATA_DIR!)).toBe(false);
  });

  test("拒绝继承数据、二进制、外部 agent、激活和全桌面录像 override", () => {
    const inherited = {
      PATH: "/usr/bin",
      CI: "true",
      RECORD_VIDEO: "1",
      SCREENPIPE_DEV_USE_PROD_DATA: "1",
      SCREENPIPE_DATA_DIR: "/real-data",
      SCREENPIPE_E2E_DATA_DIR: "/old-run",
      SCREENPIPE_E2E_RUN_ID: "old-run",
      SCREENPIPE_E2E_PRESERVE_DATA: "true",
      SCREENPIPE_E2E_APP_PATH: "/Applications/screenpipe.app/Contents/MacOS/screenpipe-app",
      SCREENPIPE_PI_AGENT_DIR: "/real-agent",
      SCREENPIPE_E2E_AI_TOOLS_HOME: "/real-home",
      SCREENPIPE_E2E_EXTERNAL_CHAT_HOME: "/real-home",
      SCREENPIPE_E2E_ALLOW_ACTIVATION: "1",
      SCREENPIPE_E2E_NON_INTRUSIVE: "0",
      SCREENPIPE_E2E_LOCAL_AI_GATEWAY: "true",
      SCREENPIPE_E2E_SEED: "onboarding,search-fixture",
      SCREENPIPE_API_KEY: "synthetic-do-not-inherit",
      ANTHROPIC_API_KEY: "synthetic-do-not-inherit",
    };
    const { env } = createF9FocusRun(appRoot, inherited);
    for (const key of Object.keys(inherited)) {
      if (["PATH", "SCREENPIPE_E2E_DATA_DIR", "SCREENPIPE_E2E_RUN_ID", "SCREENPIPE_E2E_SEED", "SCREENPIPE_E2E_ALLOW_ACTIVATION"].includes(key)) continue;
      expect(env[key]).toBeUndefined();
    }
    expect(env.PATH).toBe("/usr/bin");
    expect(env.SCREENPIPE_E2E_DATA_DIR).not.toBe("/old-run");
  });

  test("每轮使用新的隔离根和身份，不复用已有目录", () => {
    const a = createF9FocusRun(appRoot, {});
    const b = createF9FocusRun(appRoot, {});
    expect(a.env.SCREENPIPE_E2E_RUN_ID).not.toBe(b.env.SCREENPIPE_E2E_RUN_ID);
    expect(a.env.SCREENPIPE_E2E_DATA_DIR).not.toBe(b.env.SCREENPIPE_E2E_DATA_DIR);
    expect(existsSync(a.env.SCREENPIPE_E2E_DATA_DIR!)).toBe(false);
    expect(existsSync(b.env.SCREENPIPE_E2E_DATA_DIR!)).toBe(false);
  });

  test("拒绝正式端口、重复端口及非法端口", () => {
    for (const ports of [
      [3030, 11540, 4452], [3065, 11435, 4452], [3065, 11540, 3065],
      [0, 11540, 4452], [3065, 11540, 65536], [3065.5, 11540, 4452],
    ]) {
      expect(() => createF9FocusRun(appRoot, {}, ports)).toThrow();
    }
  });
});
