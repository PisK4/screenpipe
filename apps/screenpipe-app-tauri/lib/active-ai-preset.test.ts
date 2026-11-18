// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { beforeEach, describe, expect, it } from "vitest";
import {
  resetPresetReassignmentsForTests,
  resolveActiveAiPreset,
  shouldAdoptPresetReassignment,
} from "./active-ai-preset";
import type { AIPreset } from "@/lib/utils/tauri";

const configured = {
  id: "configured",
  defaultPreset: true,
  provider: "custom",
  url: "http://127.0.0.1:1/v1",
  model: "configured-model",
} as AIPreset;

const other = {
  id: "other",
  defaultPreset: false,
  provider: "custom",
  url: "http://127.0.0.1:2/v1",
  model: "other-model",
} as AIPreset;

describe("resolveActiveAiPreset", () => {
  it("uses an exact non-empty selection even when another preset is the default", () => {
    expect(resolveActiveAiPreset([configured, other], "other")).toBe(other);
  });

  it("fails closed when a non-empty selection no longer exists", () => {
    // 这是切片 1 的核心：失效 ID 不能变成默认项或首项。
    expect(resolveActiveAiPreset([configured, other], "deleted")).toBeNull();
  });

  it("falls back to the default preset only when there was no selection", () => {
    expect(resolveActiveAiPreset([other, configured], null)).toBe(configured);
  });

  it("falls back to the first preset when no default exists", () => {
    expect(resolveActiveAiPreset([other], null)).toBe(other);
  });

  it("returns null for an empty list", () => {
    expect(resolveActiveAiPreset([], null)).toBeNull();
    expect(resolveActiveAiPreset([], "deleted")).toBeNull();
  });
});

describe("preset reassignment identity", () => {
  beforeEach(() => resetPresetReassignmentsForTests());

  it("adopts only when the current or saved selection was removed", () => {
    expect(shouldAdoptPresetReassignment("removed", null, ["removed"])).toBe(true);
    expect(shouldAdoptPresetReassignment(null, "removed", ["removed"])).toBe(true);
    expect(shouldAdoptPresetReassignment("other", "removed", ["removed"])).toBe(false);
    expect(shouldAdoptPresetReassignment("other", "other", ["removed"])).toBe(false);
    expect(shouldAdoptPresetReassignment("removed", null, [])).toBe(false);
  });

  it("leaves an unrelated local selection untouched", () => {
    expect(shouldAdoptPresetReassignment("other", "removed", ["removed"])).toBe(
      false,
    );
    expect(shouldAdoptPresetReassignment("removed", null, ["removed"])).toBe(
      true,
    );
  });
});