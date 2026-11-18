// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ACTIVE_AI_PRESET_STORAGE_KEY,
  PRESET_REASSIGNMENT_EVENT,
} from "@/lib/active-ai-preset";

const mocks = vi.hoisted(() => ({
  listeners: new Map<string, (event: { payload: any }) => void>(),
}));

vi.mock("@tauri-apps/api/event", () => ({
  listen: vi.fn(
    async (event: string, handler: (event: { payload: any }) => void) => {
      mocks.listeners.set(event, handler);
      return () => mocks.listeners.delete(event);
    },
  ),
}));

import { usePresetReassignment } from "./use-preset-reassignment";

const storage = new Map<string, string>();

function emitReassignment(payload: unknown) {
  const listener = mocks.listeners.get(PRESET_REASSIGNMENT_EVENT);
  expect(listener).toBeTruthy();
  act(() => listener!({ payload }));
}

beforeEach(() => {
  storage.clear();
  mocks.listeners.clear();
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    },
  });
});

describe("usePresetReassignment", () => {
  it("adopts the replacement when the panel's own selection was deleted", () => {
    const onAdopt = vi.fn();
    renderHook(() => usePresetReassignment("removed", onAdopt));
    emitReassignment({ removedPresetIds: ["removed"], replacementId: "kept" });
    expect(onAdopt).toHaveBeenCalledWith("kept");
  });

  it("keeps an unrelated local selection untouched", () => {
    storage.set(ACTIVE_AI_PRESET_STORAGE_KEY, "removed");
    const onAdopt = vi.fn();
    renderHook(() => usePresetReassignment("other", onAdopt));
    emitReassignment({ removedPresetIds: ["removed"], replacementId: "kept" });
    expect(onAdopt).not.toHaveBeenCalled();
  });

  it("adopts the persisted replacement when the panel has no local selection", () => {
    storage.set(ACTIVE_AI_PRESET_STORAGE_KEY, "removed");
    const onAdopt = vi.fn();
    renderHook(() => usePresetReassignment(null, onAdopt));
    emitReassignment({ removedPresetIds: ["removed"], replacementId: "kept" });
    expect(onAdopt).toHaveBeenCalledWith("kept");
  });

  it("ignores unrelated deletions and malformed payloads", () => {
    storage.set(ACTIVE_AI_PRESET_STORAGE_KEY, "saved");
    const onAdopt = vi.fn();
    renderHook(() => usePresetReassignment("saved", onAdopt));
    emitReassignment({ removedPresetIds: ["another"], replacementId: "kept" });
    emitReassignment({ removedPresetIds: [], replacementId: "kept" });
    emitReassignment({ removedPresetIds: ["saved"] });
    expect(onAdopt).not.toHaveBeenCalled();
  });
});
