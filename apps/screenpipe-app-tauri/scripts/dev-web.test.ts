// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { afterAll, describe, expect, test } from "bun:test";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { webDevPageConfig } from "./dev-web";

const root = resolve(import.meta.dir, "..");
const syntheticApiKey = "synthetic-test-key";
const temporary = await mkdtemp(join(tmpdir(), "screenpipe-dev-web-test-"));
const preload = join(temporary, "launcher-preload.ts");
await writeFile(preload, `// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
import { mock } from "bun:test";
mock.module(${JSON.stringify(resolve(import.meta.dir, "i18n/prepare.mjs"))}, () => ({
  prepareLocalization: async () => console.log("TEST_PREPARE"),
}));
Bun.spawn = (command, options) => {
  const env = options.env;
  console.log("TEST_SPAWN " + JSON.stringify({command, cwd: options.cwd, env: {
    mode: env.NEXT_PUBLIC_SCREENPIPE_WEB_DEV,
    scenario: env.NEXT_PUBLIC_SCREENPIPE_WEB_SCENARIO,
    apiPort: env.NEXT_PUBLIC_SCREENPIPE_WEB_API_PORT,
    apiKey: env.NEXT_PUBLIC_SCREENPIPE_WEB_API_KEY,
  }}));
  return {
    exited: Promise.resolve(Number(process.env.TEST_EXIT_CODE ?? 23)),
    stderr: new ReadableStream({ start(controller) {
      for (const chunk of (process.env.TEST_STDERR ?? "").split("|")) controller.enqueue(new TextEncoder().encode(chunk));
      controller.close();
    }}),
    kill: () => {},
  };
};
`);

afterAll(async () => {
  await rm(temporary, { recursive: true, force: true });
});

async function launch(args: string[], env: Record<string, string | undefined> = {}) {
  const child = Bun.spawn([process.execPath, "--preload", preload, ...args], {
    cwd: root,
    env: { ...process.env, SCREENPIPE_WEB_PORT: undefined, SCREENPIPE_WEB_API_PORT: undefined, SCREENPIPE_LOCAL_API_KEY: undefined, ...env },
    stdout: "pipe",
    stderr: "pipe",
  });
  const [stdout, stderr, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ]);
  return { stdout, stderr, code };
}

describe("browser dev page config", () => {
  test("缺省保持 1420 与 loopback", () => {
    expect(webDevPageConfig(undefined)).toEqual({
      port: "1420",
      url: "http://127.0.0.1:1420/home",
      command: ["bun", "x", "next", "dev", "-H", "127.0.0.1", "-p", "1420"],
    });
  });

  test.each(["1427", "1", "65535", "01427"])("页面端口 %s 同步 URL 与参数", (input) => {
    const port = String(Number(input));
    expect(webDevPageConfig(input)).toEqual({
      port,
      url: `http://127.0.0.1:${port}/home`,
      command: ["bun", "x", "next", "dev", "-H", "127.0.0.1", "-p", port],
    });
  });

  test.each(["", "0", "-1", "65536", "1.5", "1427x", " 1427 ", "1e3", "0x590", "+1427", "NaN"])("拒绝非法页面端口 %j", (input) => {
    expect(() => webDevPageConfig(input)).toThrow("SCREENPIPE_WEB_PORT");
  });

  test("导入不 prepare、不 spawn、无信号监听或退出副作用", async () => {
    const url = pathToFileURL(resolve(import.meta.dir, "dev-web.ts")).href;
    const result = await launch(["--eval", `const before = process.listenerCount('SIGINT') + process.listenerCount('SIGTERM'); await import(${JSON.stringify(url)}); if (before !== process.listenerCount('SIGINT') + process.listenerCount('SIGTERM')) throw Error('listeners changed'); console.log('SAFE_IMPORT');`]);
    expect(result.stderr).toBe("");
    expect(result.code).toBe(0);
    expect(result.stdout.trim()).toBe("SAFE_IMPORT");
  });

  test.each(["mock", "live"])("%s 页面配置不改变 API 环境与退出码", async (mode) => {
    const result = await launch(["scripts/dev-web.ts", mode], {
      SCREENPIPE_WEB_PORT: "1427",
      SCREENPIPE_WEB_API_PORT: "34306",
      SCREENPIPE_WEB_SCENARIO: "empty",
      SCREENPIPE_LOCAL_API_KEY: syntheticApiKey,
    });
    expect(result.code).toBe(23);
    expect(result.stdout).toContain("open http://127.0.0.1:1427/home");
    expect(result.stdout.indexOf("TEST_PREPARE")).toBeLessThan(result.stdout.indexOf("TEST_SPAWN"));
    const line = result.stdout.split("\n").find((line) => line.startsWith("TEST_SPAWN "))!;
    expect(JSON.parse(line.slice("TEST_SPAWN ".length))).toEqual({
      command: webDevPageConfig("1427").command,
      cwd: root,
      env: { mode, scenario: "empty", apiPort: "34306", apiKey: mode === "live" ? syntheticApiKey : "" },
    });
    if (mode === "mock") expect(result.stdout).not.toContain(syntheticApiKey);
  });

  test("缺省 API 仍为 3030", async () => {
    const result = await launch(["scripts/dev-web.ts", "mock"]);
    expect(result.stdout).toContain('"apiPort":"3030"');
    expect(result.stdout).toContain("open http://127.0.0.1:1420/home");
  });

  test("stderr 原样转发，跨 chunk 占用标记校正 Next 的零退出", async () => {
    const result = await launch(["scripts/dev-web.ts", "mock"], { TEST_EXIT_CODE: "0", TEST_STDERR: "prefix EADDR|INUSE suffix" });
    expect(result.code).toBe(1);
    expect(result.stderr).toBe("prefix EADDRINUSE suffix");
  });

  test("普通 stderr 不改变成功退出", async () => {
    const result = await launch(["scripts/dev-web.ts", "mock"], { TEST_EXIT_CODE: "0", TEST_STDERR: "ordinary warning" });
    expect(result.code).toBe(0);
    expect(result.stderr).toBe("ordinary warning");
  });

  test("自己占用的端口使真实 launcher 非零失败且不跳号", async () => {
    const listener = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: () => new Response("owned-listener") });
    const child = Bun.spawn([process.execPath, "scripts/dev-web.ts", "mock"], {
      cwd: root,
      env: { ...process.env, SCREENPIPE_WEB_PORT: String(listener.port), SCREENPIPE_WEB_API_PORT: "34306", SCREENPIPE_I18N_MODE: "cached", SCREENPIPE_LOCAL_EDITION: "1", NEXT_TELEMETRY_DISABLED: "1" },
      stdout: "pipe",
      stderr: "pipe",
    });
    const timer = setTimeout(() => child.kill("SIGTERM"), 60000);
    try {
      const [stdout, stderr, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]);
      expect(stderr).toContain("EADDRINUSE");
      expect(code).not.toBe(0);
      expect(stdout).toContain(`open http://127.0.0.1:${listener.port}/home`);
      expect(stdout).not.toContain("Ready in");
      expect(await (await fetch(`http://127.0.0.1:${listener.port}`)).text()).toBe("owned-listener");
    } finally {
      clearTimeout(timer);
      if (child.exitCode === null) child.kill("SIGTERM");
      await child.exited;
      await listener.stop(true);
    }
  }, 90000);

  test("非法页面输入在 prepare/spawn 前失败", async () => {
    const result = await launch(["scripts/dev-web.ts", "mock"], { SCREENPIPE_WEB_PORT: "" });
    expect(result.code).toBe(1);
    expect(result.stderr).toContain("SCREENPIPE_WEB_PORT");
    expect(result.stdout).not.toContain("TEST_PREPARE");
    expect(result.stdout).not.toContain("TEST_SPAWN");
  });
});
