// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
// 仅校验 Pi 会话/项目目录不会越出本轮 E2E 数据根。

import { describe, expect, test } from "bun:test";
import { isAbsolute, relative } from "node:path";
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
