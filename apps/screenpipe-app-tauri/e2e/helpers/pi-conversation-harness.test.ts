// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
// 校验隔离路径、启动副作用快照和拒绝断言；不启动原生 App。

import { describe, expect, test } from "bun:test";
import { isAbsolute, join, relative } from "node:path";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { E2E_DATA_DIR } from "./app-launcher.js";
import {
  piHarnessLedgerPath,
  piHarnessProjectDir,
} from "./pi-conversation-harness.js";

describe("Pi harness directory containment", () => {
  test("keeps project and session dirs inside the run-owned data root", () => {
    for (const name of ["pi-history-wire", "pi-history-hosted-gateway"]) {
      const dir = piHarnessProjectDir(name);
      const rel = relative(E2E_DATA_DIR, dir);
      expect(rel.startsWith("..")).toBe(false);
      expect(isAbsolute(rel)).toBe(false);
    }
  });

  test("rejects traversal, absolute and root-equivalent dirs", () => {
    for (const name of ["../outside", "/tmp/foreign-pi-project", "."]) {
      expect(() => piHarnessProjectDir(name)).toThrow(/outside this run/);
    }
  });
});

describe("Pi harness request ledger containment", () => {
  test("keeps each session ledger inside the run-owned data root", () => {
    const paths = ["local-ai-lifecycle", "../escape", "a/b\\c"].map(
      (sessionId) => piHarnessLedgerPath(sessionId),
    );
    for (const path of paths) {
      const rel = relative(E2E_DATA_DIR, path);
      expect(rel.startsWith("..")).toBe(false);
      expect(isAbsolute(rel)).toBe(false);
    }
    expect(new Set(paths).size).toBe(paths.length);
  });
});

test("Pi start snapshots detect rewrites, extensions and unsafe paths", () => {
  const root = mkdtempSync(join(tmpdir(), "pi-start-snapshot-"));
  try {
    const child = Bun.spawnSync([process.execPath, "-e", `
      import assert from "node:assert/strict";
      import { mkdirSync, writeFileSync, utimesSync, symlinkSync } from "node:fs";
      const { E2E_DATA_DIR: root, E2E_PI_AGENT_DIR: config } = await import(${JSON.stringify(join(import.meta.dir, "app-launcher.ts"))});
      const { snapshotPiStartFiles } = await import(${JSON.stringify(join(import.meta.dir, "pi-conversation-harness.ts"))});
      mkdirSync(config, { recursive: true });
      writeFileSync(config + "/auth.json", '{"synthetic":"fixture"}');
      const project = root + "/project";
      const before = snapshotPiStartFiles(project);
      assert.deepEqual(snapshotPiStartFiles(project), before);
      const later = new Date(Date.now() + 2000);
      utimesSync(config + "/auth.json", later, later);
      assert.notDeepEqual(snapshotPiStartFiles(project), before, "same-content rewrites must be visible");
      const afterRewrite = snapshotPiStartFiles(project);
      mkdirSync(project + "/.pi/extensions", { recursive: true });
      writeFileSync(project + "/.pi/extensions/fixture.ts", "synthetic extension");
      assert.notDeepEqual(snapshotPiStartFiles(project), afterRewrite);
      const beforeEdit = snapshotPiStartFiles(project);
      writeFileSync(project + "/.pi/extensions/fixture.ts", "changed extension");
      assert.notDeepEqual(snapshotPiStartFiles(project), beforeEdit);
      assert.throws(() => snapshotPiStartFiles(root + "/../outside"), /outside this run/);
      symlinkSync(root + "/../outside", project + "/.pi/extensions/escape");
      assert.throws(() => snapshotPiStartFiles(project), /outside this run/);
    `], {
      env: { ...process.env, SCREENPIPE_E2E_DATA_DIR: root, SCREENPIPE_PI_AGENT_DIR: join(root, "pi-agent") },
      stdout: "pipe", stderr: "pipe", timeout: 10_000,
    });
    expect({ code: child.exitCode, error: child.stderr.toString() }).toEqual({ code: 0, error: "" });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("rejection checks preserve warm sessions and reject configuration mutations", () => {
  const root = mkdtempSync(join(tmpdir(), "pi-start-rejection-"));
  try {
    const child = Bun.spawnSync([process.execPath, "-e", `
      import assert from "node:assert/strict";
      import { mkdirSync, writeFileSync } from "node:fs";
      const { E2E_DATA_DIR: root, E2E_PI_AGENT_DIR: config } = await import(${JSON.stringify(join(import.meta.dir, "app-launcher.ts"))});
      const { PiConversationHarness } = await import(${JSON.stringify(join(import.meta.dir, "pi-conversation-harness.ts"))});
      mkdirSync(config, { recursive: true });
      const project = root + "/warm";
      mkdirSync(project);
      let running = false, stopCount = 0, mutate = false, loseRuntime = false;
      globalThis.browser = { executeAsync: async (_fn, cmd) => {
        if (cmd === "get_screenpipe_base_dir" || cmd === "get_active_data_dir") return { ok: true, value: root };
        if (cmd === "pi_stop") { stopCount++; running = false; return { ok: true }; }
        if (cmd === "pi_info") return { ok: true, value: { running, pid: running ? process.pid : null, projectDir: project } };
        if (cmd === "pi_start") {
          if (mutate) writeFileSync(config + "/models.json", "unexpected write");
          if (loseRuntime) running = false;
          return { ok: false, error: "synthetic admission rejection" };
        }
        throw new Error("unexpected command: " + cmd);
      } };
      const harness = new PiConversationHarness("synthetic-rejection");
      assert.equal(await harness.expectPiStartRejection({}, null, "cold"), "synthetic admission rejection");
      assert.equal(stopCount, 1);
      running = true;
      assert.equal(await harness.expectPiStartRejection({}, null, "warm", project), "synthetic admission rejection");
      assert.equal(stopCount, 1, "warm precondition must not stop the session");
      mutate = true;
      await assert.rejects(() => harness.expectPiStartRejection({}, null, "mutating", project), /changed Pi configuration/);
      mutate = false;
      loseRuntime = true;
      await assert.rejects(() => harness.expectPiStartRejection({}, null, "lost-runtime", project), /changed the Pi runtime/);
    `], {
      env: { ...process.env, SCREENPIPE_E2E_DATA_DIR: root, SCREENPIPE_PI_AGENT_DIR: join(root, "pi-agent") },
      stdout: "pipe", stderr: "pipe", timeout: 10_000,
    });
    expect({ code: child.exitCode, error: child.stderr.toString() }).toEqual({ code: 0, error: "" });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
