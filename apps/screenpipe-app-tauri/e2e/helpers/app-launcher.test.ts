// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
// 仅校验 launcher 对临时测试根和本地 E2E ledger 的隔离保障。

import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  assertPortAvailable,
  prepareE2EDataRoot,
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

  test("getAppPid accepts only this run's OS-verified owner record", async () => {
    const root = temporaryRoot();
    const launcher = join(import.meta.dir, "app-launcher.ts");
    const script = `
      const m = await import(${JSON.stringify(launcher)});
      const fs = await import("node:fs");
      const dir = m.E2E_DATA_DIR;
      const identity = m.getProcessIdentity(process.pid);
      if (!identity) throw new Error("OS process identity unavailable");
      const owner = (pid, id = identity) => ({ runId: m.E2E_RUN_ID, pid, processIdentity: id });
      const write = (name, value) => fs.writeFileSync(dir + "/" + name, typeof value === "string" ? value : JSON.stringify(value));
      const live = process.pid;
      const results = {};
      write("app.pid", String(live)); write("app-owner.json", owner(live));
      results.owned = m.getAppPid();
      write("app-owner.json", owner(live, "synthetic-other-process"));
      results.identityMismatch = m.getAppPid();
      write("app-owner.json", { ...owner(live), runId: "another-run" });
      results.foreignRun = m.getAppPid();
      write("app.pid", String(live + 1)); write("app-owner.json", owner(live));
      results.pidMismatch = m.getAppPid();
      write("app.pid", String(live)); fs.rmSync(dir + "/app-owner.json");
      results.noOwner = m.getAppPid();
      let dead = 900000;
      while (true) { try { process.kill(dead, 0); dead++; } catch (e) { if (e.code !== "EPERM") break; dead++; } }
      write("app.pid", String(dead)); write("app-owner.json", owner(dead));
      results.dead = m.getAppPid();
      console.log(JSON.stringify({ live, ...results }));
    `;
    const child = Bun.spawn([process.execPath, "-e", script], {
      env: { ...process.env, SCREENPIPE_E2E_DATA_DIR: root, SCREENPIPE_PI_AGENT_DIR: join(root, "pi-agent"), SCREENPIPE_E2E_RUN_ID: "synthetic-pid-run" },
      stdout: "pipe", stderr: "pipe",
    });
    const output = await new Response(child.stdout).text();
    const error = await new Response(child.stderr).text();
    expect(await child.exited).toBe(0);
    expect(error).toBe("");
    const parsed = JSON.parse(output.trim());
    expect(parsed.live).toEqual(expect.any(Number));
    expect(parsed).toEqual({
      live: parsed.live,
      owned: parsed.live,
      identityMismatch: null,
      foreignRun: null,
      pidMismatch: null,
      noOwner: null,
      dead: null,
    });
  });

  test("stopApp never signals a PID it did not spawn", async () => {
    const root = temporaryRoot();
    const sleeper = Bun.spawn([process.execPath, "-e", "setInterval(() => {}, 1000);"]);
    try {
      writeFileSync(join(root, "app.pid"), String(sleeper.pid));
      writeFileSync(join(root, "app-owner.json"), JSON.stringify({
        runId: "synthetic-stop-run", pid: sleeper.pid, processIdentity: "synthetic",
      }));
      const launcher = join(import.meta.dir, "app-launcher.ts");
      const child = Bun.spawn([process.execPath, "-e", `const m=await import(${JSON.stringify(launcher)});await m.stopApp();console.log("stopped");`], {
        env: { ...process.env, SCREENPIPE_E2E_DATA_DIR: root, SCREENPIPE_PI_AGENT_DIR: join(root, "pi-agent"), SCREENPIPE_E2E_RUN_ID: "synthetic-stop-run" },
        stdout: "pipe", stderr: "pipe",
      });
      expect(await new Response(child.stderr).text()).toBe("");
      expect(await child.exited).toBe(0);
      expect(existsSync(join(root, "app.pid"))).toBe(false);
      expect(existsSync(join(root, "app-owner.json"))).toBe(false);
      expect(() => process.kill(sleeper.pid, 0)).not.toThrow();
    } finally {
      sleeper.kill();
      await sleeper.exited;
    }
  });
});

describe("E2E launch preparation", () => {
  test("direct desktop launch rejects unsafe host before even opening its binary", async () => {
    const root = temporaryRoot();
    const launcher = join(import.meta.dir, "app-launcher.ts");
    const child = Bun.spawn([process.execPath, "-e", `
      import assert from "node:assert/strict";
      const m = await import(${JSON.stringify(launcher)});
      await assert.rejects(m.startApp(), /requires SCREENPIPE_E2E_ISOLATED_HOST/);
    `], {
      env: { ...process.env, SCREENPIPE_E2E_DATA_DIR: root, SCREENPIPE_PI_AGENT_DIR: join(root, "pi-agent"), SCREENPIPE_E2E_APP_PATH: join(root, "missing-app"), SCREENPIPE_E2E_DESKTOP_LOCAL_AI: "true", SCREENPIPE_E2E_LOCAL_AI_GATEWAY: "false", SCREENPIPE_E2E_ISOLATED_HOST: "false" },
      stdout: "pipe", stderr: "pipe",
    });
    expect(await new Response(child.stderr).text()).toBe("");
    expect(await child.exited).toBe(0);
    expect(existsSync(join(root, ".e2e-run-owner.json"))).toBe(false);
  });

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
  function runLauncherChild(root: string, script: string) {
    const launcher = join(import.meta.dir, "app-launcher.ts");
    return Bun.spawn([process.execPath, "-e", `const m = await import(${JSON.stringify(launcher)});${script}`], {
      env: { ...process.env, SCREENPIPE_E2E_DATA_DIR: root, SCREENPIPE_PI_AGENT_DIR: join(root, "pi-agent"), SCREENPIPE_E2E_RUN_ID: "synthetic-pi-isolation" },
      stdout: "pipe", stderr: "pipe",
    });
  }

  test("creates empty synthetic config and migration marker", async () => {
    const root = temporaryRoot();
    const child = runLauncherChild(root, `
      m.preparePiAgentDir();
      const fs = await import("node:fs");
      console.log(JSON.stringify({
        files: ["settings.json", "models.json", "auth.json"].map((name) => JSON.parse(fs.readFileSync(m.E2E_PI_AGENT_DIR + "/" + name, "utf8"))),
        marker: fs.existsSync(m.E2E_PI_AGENT_DIR + "/.migrated-from-global"),
        inside: m.E2E_PI_AGENT_DIR.startsWith(m.E2E_DATA_DIR + "/"),
      }));
    `);
    const output = await new Response(child.stdout).text();
    expect(await new Response(child.stderr).text()).toBe("");
    expect(await child.exited).toBe(0);
    expect(JSON.parse(output.trim())).toEqual({ files: [{}, {}, {}], marker: true, inside: true });
  });

  test("keeps test-written config on preserve restart", async () => {
    const root = temporaryRoot();
    const child = runLauncherChild(root, `
      m.preparePiAgentDir();
      const fs = await import("node:fs");
      fs.writeFileSync(m.E2E_PI_AGENT_DIR + "/settings.json", '{"compaction":{"enabled":true}}\\n');
      m.preparePiAgentDir();
      console.log(fs.readFileSync(m.E2E_PI_AGENT_DIR + "/settings.json", "utf8"));
    `);
    const output = await new Response(child.stdout).text();
    expect(await new Response(child.stderr).text()).toBe("");
    expect(await child.exited).toBe(0);
    expect(output).toContain('"compaction"');
  });

  test("rejects an explicit Pi dir outside the run root", async () => {
    const root = temporaryRoot();
    const child = runLauncherChild(root, `
      try { m.preparePiAgentDir(${JSON.stringify(join(root, "..", "foreign-pi"))}); console.log("NO_THROW"); }
      catch (error) { console.log(error.message); }
    `);
    const output = await new Response(child.stdout).text();
    expect(await child.exited).toBe(0);
    expect(output).toContain("outside this run's data root");
    expect(output).not.toContain("NO_THROW");
  });

  test("rejects a linked directory that escapes the run root", async () => {
    const root = temporaryRoot();
    const outside = temporaryRoot();
    symlinkSync(outside, join(root, "linked"), process.platform === "win32" ? "junction" : "dir");
    const child = runLauncherChild(root, `
      const inside = m.assertInsideRunDataRoot(m.E2E_DATA_DIR + "/linked/nested", "test dir");
      console.log(JSON.stringify({ inside }));
    `);
    const output = await new Response(child.stderr).text();
    expect(await child.exited).not.toBe(0);
    expect(output).toContain("after resolving links");
  });

  test("rejects a symlinked Pi config file and leaves its target unchanged", async () => {
    const root = temporaryRoot();
    const outside = temporaryRoot();
    const target = join(outside, "real-auth.json");
    writeFileSync(target, "outside-sentinel");
    mkdirSync(join(root, "pi-agent"), { recursive: true });
    symlinkSync(target, join(root, "pi-agent", "auth.json"));
    const child = runLauncherChild(root, `
      try { m.preparePiAgentDir(); console.log("NO_THROW"); }
      catch (error) { console.log(error.message); }
    `);
    const output = await new Response(child.stdout).text();
    expect(await child.exited).toBe(0);
    expect(output).toContain("after resolving links");
    expect(readFileSync(target, "utf8")).toBe("outside-sentinel");
  });

  test("rejects a symlinked Pi migration marker and leaves its target unchanged", async () => {
    const root = temporaryRoot();
    const outside = temporaryRoot();
    const target = join(outside, "real-marker");
    writeFileSync(target, "outside-sentinel");
    mkdirSync(join(root, "pi-agent"), { recursive: true });
    symlinkSync(target, join(root, "pi-agent", ".migrated-from-global"));
    const child = runLauncherChild(root, `
      try { m.preparePiAgentDir(); console.log("NO_THROW"); }
      catch (error) { console.log(error.message); }
    `);
    const output = await new Response(child.stdout).text();
    expect(await child.exited).toBe(0);
    expect(output).toContain("after resolving links");
    expect(readFileSync(target, "utf8")).toBe("outside-sentinel");
  });

  test("does not create a file outside the root through a dangling link", async () => {
    const root = temporaryRoot();
    const outside = temporaryRoot();
    const target = join(outside, "created-through-link.json");
    mkdirSync(join(root, "pi-agent"), { recursive: true });
    symlinkSync(target, join(root, "pi-agent", "auth.json"));
    const child = runLauncherChild(root, `
      try { m.preparePiAgentDir(); console.log("NO_THROW"); }
      catch (error) { console.log(error.message); }
    `);
    const output = await new Response(child.stdout).text();
    expect(await child.exited).toBe(0);
    expect(output).toContain("after resolving links");
    expect(existsSync(target)).toBe(false);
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
