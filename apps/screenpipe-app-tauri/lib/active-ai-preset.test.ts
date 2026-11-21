// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { beforeEach, describe, expect, it } from "vitest";
import {
  pickPresetReplacement,
  resetPresetReassignmentsForTests,
  resolveActiveAiPreset,
  selectUniqueDefaultPreset,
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

  it("does not fall back to the first preset when no default exists", () => {
    // 零个默认属于待修复状态：既不能选首项，也不能凭顺序猜用户意图。
    expect(resolveActiveAiPreset([other], null)).toBeNull();
  });

  it("does not pick any preset when several defaults exist", () => {
    const secondDefault = { ...other, id: "second-default", defaultPreset: true } as AIPreset;
    expect(resolveActiveAiPreset([configured, secondDefault], null)).toBeNull();
    expect(selectUniqueDefaultPreset([configured, secondDefault])).toBeNull();
    expect(selectUniqueDefaultPreset([configured, other])).toBe(configured);
    expect(selectUniqueDefaultPreset([other])).toBeNull();
  });

  it("returns null for an empty list", () => {
    expect(resolveActiveAiPreset([], null)).toBeNull();
    expect(resolveActiveAiPreset([], "deleted")).toBeNull();
  });
});

describe("pickPresetReplacement", () => {
  it("prefers the unique default preset", () => {
    expect(pickPresetReplacement([configured, other])).toBe(configured);
  });

  it("uses the only survivor when the list has a single preset without a default", () => {
    expect(pickPresetReplacement([other])).toBe(other);
  });

  it("refuses to guess when several presets have no unique default", () => {
    expect(pickPresetReplacement([configured, other].map((p) => ({ ...p, defaultPreset: false })))).toBeNull();
  });

  it("refuses to guess when several defaults exist", () => {
    expect(pickPresetReplacement([configured, { ...other, defaultPreset: true }])).toBeNull();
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