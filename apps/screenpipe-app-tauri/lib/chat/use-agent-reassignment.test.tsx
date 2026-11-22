// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ACTIVE_AI_AGENT_STORAGE_KEY,
  AGENT_REASSIGNMENT_EVENT,
} from "@/lib/active-agent";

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

import { useAgentReassignment } from "./use-agent-reassignment";

const storage = new Map<string, string>();

function emitReassignment(payload: unknown) {
  const listener = mocks.listeners.get(AGENT_REASSIGNMENT_EVENT);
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

describe("useAgentReassignment", () => {
  it("adopts the replacement when the panel's own selection was deleted", () => {
    const onAdopt = vi.fn();
    renderHook(() => useAgentReassignment("removed", onAdopt));
    emitReassignment({ removedAgentIds: ["removed"], replacementId: "kept" });
    expect(onAdopt).toHaveBeenCalledWith("kept");
  });

  it("keeps an unrelated local selection untouched", () => {
    storage.set(ACTIVE_AI_AGENT_STORAGE_KEY, "removed");
    const onAdopt = vi.fn();
    renderHook(() => useAgentReassignment("other", onAdopt));
    emitReassignment({ removedAgentIds: ["removed"], replacementId: "kept" });
    expect(onAdopt).not.toHaveBeenCalled();
  });

  it("adopts the persisted replacement when the panel has no local selection", () => {
    storage.set(ACTIVE_AI_AGENT_STORAGE_KEY, "removed");
    const onAdopt = vi.fn();
    renderHook(() => useAgentReassignment(null, onAdopt));
    emitReassignment({ removedAgentIds: ["removed"], replacementId: "kept" });
    expect(onAdopt).toHaveBeenCalledWith("kept");
  });

  it("ignores unrelated deletions and malformed payloads", () => {
    storage.set(ACTIVE_AI_AGENT_STORAGE_KEY, "saved");
    const onAdopt = vi.fn();
    renderHook(() => useAgentReassignment("saved", onAdopt));
    emitReassignment({ removedAgentIds: ["another"], replacementId: "kept" });
    emitReassignment({ removedAgentIds: [], replacementId: "kept" });
    emitReassignment({ removedAgentIds: ["saved"] });
    expect(onAdopt).not.toHaveBeenCalled();
  });
});
