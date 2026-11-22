// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { beforeEach, describe, expect, it } from "vitest";
import {
  pickAgentReplacement,
  resetAgentReassignmentsForTests,
  resolveActiveAiAgent,
  selectUniqueDefaultAgent,
  shouldAdoptAgentReassignment,
} from "./active-agent";
import type { AIAgent } from "@/lib/utils/tauri";

const configured = {
  id: "configured",
  defaultAgent: true,
  provider: "custom",
  url: "http://127.0.0.1:1/v1",
  model: "configured-model",
} as AIAgent;

const other = {
  id: "other",
  defaultAgent: false,
  provider: "custom",
  url: "http://127.0.0.1:2/v1",
  model: "other-model",
} as AIAgent;

describe("resolveActiveAiAgent", () => {
  it("uses an exact non-empty selection even when another agent is the default", () => {
    expect(resolveActiveAiAgent([configured, other], "other")).toBe(other);
  });

  it("fails closed when a non-empty selection no longer exists", () => {
    // 这是切片 1 的核心：失效 ID 不能变成默认项或首项。
    expect(resolveActiveAiAgent([configured, other], "deleted")).toBeNull();
  });

  it("falls back to the default agent only when there was no selection", () => {
    expect(resolveActiveAiAgent([other, configured], null)).toBe(configured);
  });

  it("does not fall back to the first agent when no default exists", () => {
    // 零个默认属于待修复状态：既不能选首项，也不能凭顺序猜用户意图。
    expect(resolveActiveAiAgent([other], null)).toBeNull();
  });

  it("does not pick any agent when several defaults exist", () => {
    const secondDefault = { ...other, id: "second-default", defaultAgent: true } as AIAgent;
    expect(resolveActiveAiAgent([configured, secondDefault], null)).toBeNull();
    expect(selectUniqueDefaultAgent([configured, secondDefault])).toBeNull();
    expect(selectUniqueDefaultAgent([configured, other])).toBe(configured);
    expect(selectUniqueDefaultAgent([other])).toBeNull();
  });

  it("returns null for an empty list", () => {
    expect(resolveActiveAiAgent([], null)).toBeNull();
    expect(resolveActiveAiAgent([], "deleted")).toBeNull();
  });
});

describe("pickAgentReplacement", () => {
  it("prefers the unique default agent", () => {
    expect(pickAgentReplacement([configured, other])).toBe(configured);
  });

  it("uses the only survivor when the list has a single agent without a default", () => {
    expect(pickAgentReplacement([other])).toBe(other);
  });

  it("refuses to guess when several agents have no unique default", () => {
    expect(pickAgentReplacement([configured, other].map((p) => ({ ...p, defaultAgent: false })))).toBeNull();
  });

  it("refuses to guess when several defaults exist", () => {
    expect(pickAgentReplacement([configured, { ...other, defaultAgent: true }])).toBeNull();
  });
});

describe("agent reassignment identity", () => {
  beforeEach(() => resetAgentReassignmentsForTests());

  it("adopts only when the current or saved selection was removed", () => {
    expect(shouldAdoptAgentReassignment("removed", null, ["removed"])).toBe(true);
    expect(shouldAdoptAgentReassignment(null, "removed", ["removed"])).toBe(true);
    expect(shouldAdoptAgentReassignment("other", "removed", ["removed"])).toBe(false);
    expect(shouldAdoptAgentReassignment("other", "other", ["removed"])).toBe(false);
    expect(shouldAdoptAgentReassignment("removed", null, [])).toBe(false);
  });

  it("leaves an unrelated local selection untouched", () => {
    expect(shouldAdoptAgentReassignment("other", "removed", ["removed"])).toBe(
      false,
    );
    expect(shouldAdoptAgentReassignment("removed", null, ["removed"])).toBe(
      true,
    );
  });
});