// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
// 仅校验 launcher 对临时测试根和本地 E2E ledger 的隔离保障。

import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  assertPortAvailable,
  prepareE2EDataRoot,
  preparePiAgentDir,
  E2E_RUN_ID,
  E2E_DATA_DIR,
  E2E_PI_AGENT_DIR,
} from "./app-launcher.js";
import {
  readGatewayLedger,
  waitForGatewayLedger,
  writeGatewayLedger,
} from "./gateway-request-ledger.js";

const temporaryRoots: string[] = [];

function temporaryRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "screenpipe-launcher-test-"));
  temporaryRoots.push(root);
  return root;
}

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

describe("E2E data root ownership", () => {
  test("preserve keeps data and fresh wipes only this run's root", () => {
    const root = temporaryRoot();
    prepareE2EDataRoot(root, "run-a", "fresh");
    writeFileSync(join(root, "sentinel.txt"), "keep me");
    prepareE2EDataRoot(root, "run-a", "preserve");
    expect(readFileSync(join(root, "sentinel.txt"), "utf8")).toBe("keep me");
    prepareE2EDataRoot(root, "run-a", "fresh");
    expect(existsSync(join(root, "sentinel.txt"))).toBe(false);
  });

  test("refuses to delete an unowned non-empty root", () => {
    const root = temporaryRoot();
    writeFileSync(join(root, "foreign.txt"), "not ours");
    expect(() => prepareE2EDataRoot(root, "run-a", "fresh")).toThrow(/ownership marker/);
    expect(readFileSync(join(root, "foreign.txt"), "utf8")).toBe("not ours");
  });

  test("preserve requires the same run id", () => {
    const root = temporaryRoot();
    prepareE2EDataRoot(root, "run-a", "fresh");
    expect(() => prepareE2EDataRoot(root, "run-b", "preserve")).toThrow(/not owned by this run/);
  });

  test("E2E PID file follows the run-owned data root", async () => {
    const root = temporaryRoot();
    const launcher = join(import.meta.dir, "app-launcher.ts");
    const child = Bun.spawn([process.execPath, "-e", `const m=await import(${JSON.stringify(launcher)});await Bun.write(m.E2E_DATA_DIR + "/app.pid", "424242");console.log(m.getAppPid());`], {
      env: { ...process.env, SCREENPIPE_E2E_DATA_DIR: root, SCREENPIPE_PI_AGENT_DIR: join(root, "pi-agent"), SCREENPIPE_E2E_RUN_ID: "synthetic-pid-run" },
      stdout: "pipe", stderr: "pipe",
    });
    const output = await new Response(child.stdout).text();
    const error = await new Response(child.stderr).text();
    expect(await child.exited).toBe(0);
    expect(error).toBe("");
    expect(output.trim()).toBe("424242");
  });
});

describe("E2E launch preparation", () => {
  test("first run claims root before gateway write; app preserve check keeps ledger", async () => {
    const root = temporaryRoot();
    const launcher = join(import.meta.dir, "app-launcher.ts");
    const child = Bun.spawn([process.execPath, "-e", `const m=await import(${JSON.stringify(launcher)});m.prepareE2ERun();await Bun.write(m.E2E_DATA_DIR+"/gateway-requests.json","synthetic-ledger");await Bun.write(m.E2E_DATA_DIR+"/sentinel.txt","keep");m.prepareE2ERun(true);console.log(JSON.stringify({ledger:await Bun.file(m.E2E_DATA_DIR+"/gateway-requests.json").text(),runId:m.E2E_RUN_ID}));`], {
      env: { ...process.env, SCREENPIPE_E2E_DATA_DIR: root, SCREENPIPE_E2E_RUN_ID: "synthetic-start-order", SCREENPIPE_PI_AGENT_DIR: join(root, "pi-agent") },
      stdout: "pipe", stderr: "pipe",
    });
    const output = await new Response(child.stdout).text();
    const error = await new Response(child.stderr).text();
    expect(await child.exited).toBe(0);
    expect(error).toBe("");
    expect(JSON.parse(output)).toEqual({ ledger: "synthetic-ledger", runId: "synthetic-start-order" });
    prepareE2EDataRoot(root, "synthetic-start-order", "preserve");
    expect(readFileSync(join(root, "sentinel.txt"), "utf8")).toBe("keep");
  });

  test("WDIO claims root before gateway, and failed startup cleans only owned resources", async () => {
    const root = temporaryRoot();
    const appRoot = join(import.meta.dir, "../..");
    const script = `
      import { mock } from "bun:test";
      import { existsSync } from "node:fs";
      const launcherPath = ${JSON.stringify(join(import.meta.dir, "app-launcher.ts"))};
      const real = { ...await import(launcherPath) };
      const steps = [];
      mock.module(launcherPath, () => ({ ...real,
        assertAppPortsAvailable: () => {},
        startApp: async (_port, options) => {
          real.prepareE2ERun(options?.preserveData);
          if (!existsSync(real.E2E_DATA_DIR + "/gateway-requests.json")) throw new Error("ledger erased");
          steps.push("app");
          throw new Error("synthetic-start-failure");
        },
        stopApp: async () => { steps.push("stop-app"); },
      }));
      mock.module(${JSON.stringify(join(appRoot, "../../packages/ai-gateway/src/test/local-gateway-harness.ts"))}, () => ({
        LOCAL_GATEWAY_SERVICE_TOKEN: "SYNTHETIC_GATEWAY_TOKEN",
        LocalGatewayHarness: { start: async () => {
          if (!existsSync(real.E2E_DATA_DIR + "/.e2e-run-owner.json")) throw new Error("unclaimed root");
          steps.push("gateway");
          return { baseUrl: "http://127.0.0.1:1", outboundRequests: [], assertNoUnexpectedOutboundRequests() {}, dispose: async () => { steps.push("stop-gateway"); } };
        } },
      }));
      mock.module(${JSON.stringify(join(import.meta.dir, "gateway-request-proxy.ts"))}, () => ({
        GatewayRequestProxy: { start: async () => ({ baseUrl: "http://127.0.0.1:1", requests: [], dispose: async () => { steps.push("stop-proxy"); } }) },
      }));
      const { config } = await import(${JSON.stringify(join(appRoot, "e2e/wdio.conf.ts"))});
      try { await config.onPrepare(); throw new Error("missing failure"); } catch (error) { if (error.message !== "synthetic-start-failure") throw error; }
      if (existsSync(real.E2E_DATA_DIR + "/gateway-requests.json")) throw new Error("ledger not cleaned");
      if (!existsSync(real.E2E_DATA_DIR + "/.e2e-run-owner.json")) throw new Error("diagnostic root lost");
      for (const key of ["SCREENPIPE_API_KEY", "SCREENPIPE_E2E_AI_GATEWAY_URL", "SCREENPIPE_E2E_LOCAL_AI_GATEWAY_TOKEN", "SCREENPIPE_E2E_GATEWAY_REQUESTS_FILE", "SCREENPIPE_E2E_GATEWAY_INBOUND_REQUESTS_FILE"]) if (process.env[key] !== (key === "SCREENPIPE_API_KEY" ? "SYNTHETIC_PREVIOUS_TOKEN" : undefined)) throw new Error("environment not restored: " + key);
      console.log("RESULT:" + JSON.stringify(steps));
    `;
    const child = Bun.spawn([process.execPath, "-e", script], {
      cwd: appRoot,
      env: { ...process.env, SCREENPIPE_E2E_DATA_DIR: root, SCREENPIPE_PI_AGENT_DIR: join(root, "pi-agent"), SCREENPIPE_E2E_RUN_ID: "synthetic-hook", SCREENPIPE_E2E_LOCAL_AI_GATEWAY: "true", SCREENPIPE_API_KEY: "SYNTHETIC_PREVIOUS_TOKEN" },
      stdout: "pipe", stderr: "pipe",
    });
    const output = await new Response(child.stdout).text();
    const error = await new Response(child.stderr).text();
    expect(error).toBe("");
    expect(await child.exited).toBe(0);
    const result = output.split("\n").find(line => line.startsWith("RESULT:"));
    expect(JSON.parse(result!.slice(7))).toEqual(["gateway", "app", "stop-app", "stop-proxy", "stop-gateway"]);
  });

  test("worker inherits the same run identity and Pi root", async () => {
    const launcher = join(import.meta.dir, "app-launcher.ts");
    const child = Bun.spawn([process.execPath, "-e", `const m=await import(${JSON.stringify(launcher)});console.log(JSON.stringify({runId:m.E2E_RUN_ID,root:m.E2E_DATA_DIR,pi:m.E2E_PI_AGENT_DIR}));`], {
      env: { ...process.env }, stdout: "pipe", stderr: "pipe",
    });
    const output = await new Response(child.stdout).text();
    expect(await child.exited).toBe(0);
    expect(JSON.parse(output)).toEqual({ runId: E2E_RUN_ID, root: E2E_DATA_DIR, pi: E2E_PI_AGENT_DIR });
  });

  test("refuses Pi config outside the run data root", async () => {
    const root = temporaryRoot();
    const launcher = join(import.meta.dir, "app-launcher.ts");
    const child = Bun.spawn([process.execPath, "-e", `await import(${JSON.stringify(launcher)});`], {
      env: { ...process.env, SCREENPIPE_E2E_DATA_DIR: root, SCREENPIPE_PI_AGENT_DIR: join(root, "..", "foreign-pi") },
      stdout: "pipe", stderr: "pipe",
    });
    const error = await new Response(child.stderr).text();
    expect(await child.exited).not.toBe(0);
    expect(error).toContain("outside this run's data root");
  });
});

describe("Pi agent isolation", () => {
  test("creates empty synthetic config and migration marker", () => {
    const dir = join(temporaryRoot(), "pi-agent");
    preparePiAgentDir(dir);
    for (const name of ["settings.json", "models.json", "auth.json"]) expect(JSON.parse(readFileSync(join(dir, name), "utf8"))).toEqual({});
    expect(existsSync(join(dir, ".migrated-from-global"))).toBe(true);
  });

  test("keeps test-written config on preserve restart", () => {
    const dir = join(temporaryRoot(), "pi-agent");
    preparePiAgentDir(dir);
    writeFileSync(join(dir, "settings.json"), '{"compaction":{"enabled":true}}\n');
    preparePiAgentDir(dir);
    expect(readFileSync(join(dir, "settings.json"), "utf8")).toContain('"compaction"');
  });
});

describe("E2E port check", () => {
  test("fails closed and leaves the unknown listener alive", async () => {
    const server = createServer();
    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("test server did not expose a TCP port");
    expect(() => assertPortAvailable(address.port)).toThrow(/already in use/);
    expect(() => assertPortAvailable(address.port)).toThrow(String(process.pid));
    expect(server.listening).toBe(true);
    server.close();
  });

  test("refuses launch if port inspection is unavailable", async () => {
    const launcher = join(import.meta.dir, "app-launcher.ts");
    const child = Bun.spawn([process.execPath, "-e", `const m=await import(${JSON.stringify(launcher)});m.assertPortAvailable(12345);`], {
      env: { ...process.env, PATH: "" }, stdout: "pipe", stderr: "pipe",
    });
    const error = await new Response(child.stderr).text();
    expect(await child.exited).not.toBe(0);
    expect(error).toContain("refusing to launch");
  });

  test("treats a closed local listener as an available port", async () => {
    const server = createServer();
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("test server port missing");
    await new Promise<void>(resolve => server.close(() => resolve()));
    expect(() => assertPortAvailable(address.port)).not.toThrow();
  });
});

describe("gateway request ledger", () => {
  test("round-trips an atomic snapshot", () => {
    const path = join(temporaryRoot(), "requests.json");
    writeGatewayLedger(path, { runId: E2E_RUN_ID, seq: 7, writtenAt: 123, requests: [{ url: "http://127.0.0.1/v1/models" }] });
    expect(readGatewayLedger(path, "test ledger")).toEqual({ runId: E2E_RUN_ID, seq: 7, writtenAt: 123, requests: [{ url: "http://127.0.0.1/v1/models" }] });
  });

  test("missing, corrupt, malformed or stale ledgers never mean zero requests", async () => {
    const path = join(temporaryRoot(), "requests.json");
    expect(() => readGatewayLedger(undefined, "test ledger")).toThrow(/not configured/);
    expect(() => readGatewayLedger(path, "test ledger")).toThrow(/unreadable/);
    writeFileSync(path, "{not json");
    expect(() => readGatewayLedger(path, "test ledger")).toThrow(/not valid JSON/);
    writeFileSync(path, '{"runId":"synthetic","seq":1,"writtenAt":1,"requests":[]}');
    expect(() => readGatewayLedger(path, "test ledger")).toThrow(/another run/);
    writeFileSync(path, JSON.stringify({ runId: E2E_RUN_ID, seq: 1, requests: [] }));
    expect(() => readGatewayLedger(path, "test ledger")).toThrow(/timestamp/);
    writeGatewayLedger(path, { runId: E2E_RUN_ID, seq: 1, writtenAt: Date.now(), requests: [] });
    await expect(waitForGatewayLedger(path, "test ledger", snapshot => snapshot.seq > 2, { timeoutMs: 100, intervalMs: 10 })).rejects.toThrow(/stale/);
  });

  test("independent worker reads the fresh sequence", async () => {
    const path = join(temporaryRoot(), "requests.json");
    writeGatewayLedger(path, { runId: E2E_RUN_ID, seq: 1, writtenAt: Date.now(), requests: [] });
    const ledger = join(import.meta.dir, "gateway-request-ledger.ts");
    const child = Bun.spawn([process.execPath, "-e", `const m=await import(${JSON.stringify(ledger)});const s=await m.waitForGatewayLedger(${JSON.stringify(path)},"worker",s=>s.seq>1,{timeoutMs:2000,intervalMs:10});console.log(JSON.stringify(s));`], { env: { ...process.env }, stdout: "pipe", stderr: "pipe" });
    writeGatewayLedger(path, { runId: E2E_RUN_ID, seq: 2, writtenAt: Date.now(), requests: [] });
    const output = await new Response(child.stdout).text();
    expect(await child.exited).toBe(0);
    expect(JSON.parse(output)).toEqual({ runId: E2E_RUN_ID, seq: 2, writtenAt: expect.any(Number), requests: [] });
  });
});
