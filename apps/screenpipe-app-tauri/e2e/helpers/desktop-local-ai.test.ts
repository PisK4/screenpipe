// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("focused desktop lanes fail before launching and the sink records only request metadata", () => {
  const root = mkdtempSync(join(tmpdir(), "desktop-local-ai-test-"));
  try {
    const child = Bun.spawnSync([process.execPath, "-e", `
      import { expect, mock, test } from "bun:test";
      import { mkdtempSync, rmSync } from "node:fs";
      import { tmpdir } from "node:os";
      import { join } from "node:path";
      const root = mkdtempSync(join(tmpdir(), "desktop-local-ai-child-"));
      try {
      const launcherPath = ${JSON.stringify(join(import.meta.dir, "app-launcher.ts"))};
      const wdioPath = ${JSON.stringify(join(import.meta.dir, "../wdio.conf.ts"))};
      const sinkPath = ${JSON.stringify(join(import.meta.dir, "desktop-local-ai.ts"))};
      const realLauncher = await import(launcherPath);
      mock.module(launcherPath, () => ({ ...realLauncher,
        assertAppPortsAvailable: () => { throw new Error("test must not reach App startup"); },
        startApp: () => { throw new Error("test must not launch an App"); },
      }));
      const { config } = await import(wdioPath);
      const { readDesktopGatewaySink, startDesktopGatewaySink, validateDesktopLocalAiSelection } = await import(sinkPath);
      for (const spec of [
        "chat-local-ai-gateway.spec.ts", "chat-new-chat-first-message-ux.spec.ts",
        "local-ai-preset-lifecycle.spec.ts", "daily-summary-local-provider.spec.ts",
      ]) {
        await assert.rejects(() => config.onPrepare({ spec: ["e2e/specs/" + spec] }), {
          name: "SevereServiceError", message: /requires SCREENPIPE_E2E_DESKTOP_LOCAL_AI/,
        });
      }
      assert.throws(() => validateDesktopLocalAiSelection(["e2e/specs/chat-new-chat-first-message-ux*"], false), /requires/);
      assert.doesNotThrow(() => validateDesktopLocalAiSelection([], false));
      assert.doesNotThrow(() => validateDesktopLocalAiSelection(["e2e/specs/pipe-local-ai-gateway.spec.ts"], false));
      process.env.SCREENPIPE_E2E_LOCAL_AI_CAPTURE = "true";
      await assert.rejects(() => config.onPrepare(), /requires SCREENPIPE_E2E_DESKTOP_LOCAL_AI/);
      delete process.env.SCREENPIPE_E2E_LOCAL_AI_CAPTURE;
      process.env.SCREENPIPE_E2E_DESKTOP_LOCAL_AI = "true";
      delete process.env.SCREENPIPE_E2E_ISOLATED_HOST;
      await assert.rejects(() => config.onPrepare(), {
        name: "SevereServiceError", message: /requires SCREENPIPE_E2E_ISOLATED_HOST/,
      });
      process.env.SCREENPIPE_E2E_ISOLATED_HOST = "true";
      await assert.rejects(() => config.onPrepare(), /requires no-recording/);
      process.env.SCREENPIPE_E2E_LOCAL_AI_CAPTURE = "true";
      await assert.rejects(() => config.onPrepare(), /exactly the onboarding,no-audio seeds/);
      assert.equal(await Bun.file(realLauncher.E2E_DATA_DIR + "/.e2e-run-owner.json").exists(), false);
      process.env.SCREENPIPE_E2E_DATA_DIR = join(root, "data");
      await (await import("node:fs/promises")).mkdir(realLauncher.E2E_DATA_DIR, { recursive: true });
      delete process.env.SCREENPIPE_E2E_AI_GATEWAY_URL;
      await assert.rejects(readDesktopGatewaySink, /not configured/);
      const sink = await startDesktopGatewaySink();
      process.env.SCREENPIPE_E2E_AI_GATEWAY_URL = sink.baseUrl;
      try {
        const baseline = await readDesktopGatewaySink();
        assert.equal(baseline.requests.length, 0);
        const response = await fetch(sink.baseUrl + "/chat/completions?ignore=secret", { method: "POST", body: "synthetic context" });
        assert.equal(response.status, 503);
        const after = await readDesktopGatewaySink();
        assert.ok(after.seq > baseline.seq);
        assert.deepEqual(after.requests, [{ method: "POST", path: "/v1/chat/completions" }]);
      } finally {
        await sink.dispose();
      }
      await assert.rejects(readDesktopGatewaySink);
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    `], {
      env: {
        ...process.env,
        SCREENPIPE_E2E_DATA_DIR: join(root, "data"),
        SCREENPIPE_E2E_RUN_ID: "synthetic-desktop-sink",
        SCREENPIPE_PI_AGENT_DIR: join(root, "data", "pi-agent"),
        SCREENPIPE_E2E_DESKTOP_LOCAL_AI: "false",
        SCREENPIPE_E2E_LOCAL_AI_GATEWAY: "false",
        SCREENPIPE_E2E_SEED: "onboarding",
      },
      stdout: "pipe", stderr: "pipe", timeout: 10_000,
    });
    expect({ exitCode: child.exitCode, stderr: child.stderr.toString() }).toEqual({ exitCode: 0, stderr: "" });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
