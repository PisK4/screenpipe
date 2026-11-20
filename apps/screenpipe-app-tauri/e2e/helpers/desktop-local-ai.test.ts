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
      import assert from "node:assert/strict";
      import { config } from "./e2e/wdio.conf.ts";
      import { readDesktopGatewaySink, startDesktopGatewaySink, validateDesktopLocalAiSelection } from "./e2e/helpers/desktop-local-ai.ts";
      await assert.rejects(() => config.onPrepare({ spec: ["e2e/specs/chat-local-ai-gateway.spec.ts"] }), /requires SCREENPIPE_E2E_DESKTOP_LOCAL_AI/);
      assert.throws(() => validateDesktopLocalAiSelection(["e2e/specs/chat-new-chat-first-message-ux*"], false), /requires/);
      assert.doesNotThrow(() => validateDesktopLocalAiSelection([], false));
      assert.doesNotThrow(() => validateDesktopLocalAiSelection(["e2e/specs/pipe-local-ai-gateway.spec.ts"], false));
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
    `], {
      env: { ...process.env, SCREENPIPE_E2E_DATA_DIR: root, SCREENPIPE_E2E_RUN_ID: "synthetic-desktop-sink", SCREENPIPE_E2E_DESKTOP_LOCAL_AI: "false" },
      stdout: "pipe", stderr: "pipe", timeout: 10_000,
    });
    expect({ exitCode: child.exitCode, stderr: child.stderr.toString() }).toEqual({ exitCode: 0, stderr: "" });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
