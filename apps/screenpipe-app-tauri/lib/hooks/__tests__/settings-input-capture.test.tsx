// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SettingsProvider, createDefaultSettingsObject, useSettings } from "../use-settings";

const state = vi.hoisted(() => ({
  settings: undefined as Record<string, unknown> | undefined,
  listeners: new Set<(settings: Record<string, unknown>) => Promise<void>>(),
}));
vi.mock("@tauri-apps/plugin-store", () => ({
  Store: { load: async () => ({
    get: async () => state.settings,
    set: async (_key: string, value: Record<string, unknown>) => { state.settings = value; },
    save: async () => {},
    onKeyChange: async (_key: string, callback: (settings: Record<string, unknown>) => Promise<void>) => {
      state.listeners.add(callback);
      return () => { state.listeners.delete(callback); };
    },
  }) },
}));
vi.mock("@tauri-apps/api/path", () => ({ homeDir: async () => "/tmp" }));
vi.mock("@tauri-apps/api/event", () => ({ listen: async () => () => {}, emit: async () => {} }));
vi.mock("@tauri-apps/plugin-os", () => ({ platform: () => "macos" }));
vi.mock("@/lib/api", () => ({
  configureApi: () => {}, refreshApiConfig: async () => {}, onUnauthorized: () => () => {},
}));
vi.mock("@/lib/utils/tauri", () => ({
  commands: {
    getScreenpipeBaseDir: async () => ({ status: "ok", data: "/tmp" }),
    getCloudToken: async () => null,
    setCloudToken: async () => ({ status: "ok", data: null }),
    reencryptStore: async () => {},
    setBrowserCookieAccessState: async () => {},
  },
}));

async function loadSettings() {
  const hook = renderHook(() => useSettings(), { wrapper: SettingsProvider });
  await waitFor(() => expect(hook.result.current.isSettingsLoaded).toBe(true));
  expect(hook.result.current.loadingError).toBeNull();
  return hook;
}

describe("stored input capture defaults", () => {
  beforeEach(() => {
    state.listeners.clear();
    state.settings = { ...createDefaultSettingsObject(), deviceId: "test-device" };
  });

  it("uses local defaults for an empty store", async () => {
    state.settings = undefined;
    const { result } = await loadSettings();
    expect(result.current.settings.disableClipboardCapture).toBe(true);
    expect(result.current.settings.disableKeyboardCapture).toBe(true);
  });

  it("fills absent capture settings with local defaults", async () => {
    delete state.settings!.disableClipboardCapture;
    delete state.settings!.disableKeyboardCapture;
    const { result } = await loadSettings();
    expect(result.current.settings.disableClipboardCapture).toBe(true);
    expect(result.current.settings.disableKeyboardCapture).toBe(true);
    expect(state.settings!.disableClipboardCapture).toBe(true);
    expect(state.settings!.disableKeyboardCapture).toBe(true);
  });

  it("keeps saved choices and restores local defaults on explicit reset", async () => {
    const { result } = await loadSettings();
    expect(result.current.settings.disableClipboardCapture).toBe(true);
    expect(result.current.settings.disableKeyboardCapture).toBe(true);
    await act(async () => { await result.current.resetSetting("disableKeyboardCapture"); });
    expect(state.settings!.disableKeyboardCapture).toBe(true);
    await act(async () => { await result.current.updateSettings({ disableClipboardCapture: false, disableKeyboardCapture: false }); });
    expect(state.settings!.disableClipboardCapture).toBe(false);
    expect(state.settings!.disableKeyboardCapture).toBe(false);
    await act(async () => { await result.current.resetSettings(); });
    expect(state.settings!.disableClipboardCapture).toBe(true);
    expect(state.settings!.disableKeyboardCapture).toBe(true);
  });

  it("fills missing PII defaults with the local backend", async () => {
    delete state.settings!.asyncPiiRedaction;
    delete state.settings!.asyncImagePiiRedaction;
    delete state.settings!.piiBackend;
    const { result } = await loadSettings();
    expect(result.current.settings.asyncPiiRedaction).toBe(false);
    expect(result.current.settings.asyncImagePiiRedaction).toBe(false);
    expect(result.current.settings.piiBackend).toBe("local");
    expect(state.settings!.asyncPiiRedaction).toBe(false);
    expect(state.settings!.asyncImagePiiRedaction).toBe(false);
    expect(state.settings!.piiBackend).toBe("local");
  });

  it("keeps saved local/off choices until an explicit reset", async () => {
    state.settings = {
      ...state.settings!,
      usePiiRemoval: false,
      asyncPiiRedaction: false,
      asyncImagePiiRedaction: false,
      piiBackend: "local",
    };
    const { result } = await loadSettings();
    expect(result.current.settings.asyncPiiRedaction).toBe(false);
    expect(result.current.settings.asyncImagePiiRedaction).toBe(false);
    expect(result.current.settings.piiBackend).toBe("local");
    await act(async () => { await result.current.resetSettings(); });
    expect(state.settings!.usePiiRemoval).toBe(true);
    expect(state.settings!.asyncPiiRedaction).toBe(false);
    expect(state.settings!.asyncImagePiiRedaction).toBe(false);
    expect(state.settings!.piiBackend).toBe("local");
  });
});
