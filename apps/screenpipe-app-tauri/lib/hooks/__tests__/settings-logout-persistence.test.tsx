// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SettingsProvider, createDefaultSettingsObject, useSettings } from "../use-settings";

const state = vi.hoisted(() => ({
  settings: undefined as any,
  token: null as string | null,
  pauseSave: null as null | (() => Promise<void>),
  signedOut: false,
  lateWrites: [] as string[],
  deferredWrites: [] as (() => void)[],
  events: new Map<string, Set<() => void>>(),
  local: false,
  interceptorToken: undefined as undefined | (() => string | undefined),
}));
// 产品代码已不再用此开关控制账户刷新；两种取值仍用于防止构建门回归。
vi.mock("@/lib/local-edition", () => ({
  get LOCAL_EDITION() { return state.local; },
}));
vi.mock("@/lib/auth-guard", () => ({
  installAuthInterceptor: (getToken: () => string | undefined) => {
    state.interceptorToken = getToken;
  },
}));
vi.mock("@tauri-apps/plugin-store", () => ({ Store: { load: async () => ({
  get: async () => structuredClone(state.settings),
  set: async (_: string, value: unknown) => { state.settings = structuredClone(value); },
  save: async () => { const pause = state.pauseSave; state.pauseSave = null; await pause?.(); },
  onKeyChange: async () => () => {},
}) } }));
vi.mock("@tauri-apps/api/path", () => ({ homeDir: async () => "/tmp" }));
vi.mock("@tauri-apps/api/event", () => ({
  listen: async (name: string, cb: () => void) => {
    const callbacks = state.events.get(name) ?? new Set();
    state.events.set(name, callbacks); callbacks.add(cb);
    return () => callbacks.delete(cb);
  },
  emit: async (name: string) => { for (const cb of state.events.get(name) ?? []) cb(); },
}));
vi.mock("@tauri-apps/plugin-os", () => ({ platform: () => "windows" }));
vi.mock("@/lib/api", () => ({ configureApi: () => {}, refreshApiConfig: async () => {}, onUnauthorized: () => () => {} }));
vi.mock("@/lib/utils/tauri", () => ({ commands: {
  getScreenpipeBaseDir: async () => ({ status: "ok", data: "/tmp" }),
  getCloudToken: async () => state.token,
  setCloudToken: async (token: string | null) => {
    // Native IPC/persistence is asynchronous. A stale refresh must not issue a
    // token write after logout, since it can finish after the deletion.
    if (token && state.signedOut) {
      state.lateWrites.push(token);
      if (state.lateWrites.length === 1) await new Promise<void>(resolve => state.deferredWrites.push(resolve));

    }
    state.token = token;
    return { status: "ok", data: null };
  },
  reencryptStore: async () => {}, setBrowserCookieAccessState: async () => {},
} }));

async function mount() {
  const hook = renderHook(() => useSettings(), { wrapper: SettingsProvider });
  await waitFor(() => expect(hook.result.current.isSettingsLoaded).toBe(true));
  return hook;
}
beforeEach(() => {
  state.local = false;
  state.interceptorToken = undefined;
  state.settings = { ...createDefaultSettingsObject() };
  state.token = null; state.signedOut = false; state.pauseSave = null;
  state.lateWrites = []; state.deferredWrites = []; state.events.clear();
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ user: {
    id: "test-user", email: "logout@example.test", cloud_subscribed: false,
  } }), { status: 200 })));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("产品账户已退役", () => {
  it("个人模式不刷新残留账户", async () => {
    state.local = true;
    state.token = "stored-session";
    state.settings.user = { id: "stored-user", token: state.token };
    await mount();
    expect(fetch).not.toHaveBeenCalled();
    expect(state.interceptorToken?.()).toBeUndefined();
    expect(state.token).toBe("stored-session");
  });

  it("非 local 构建也不刷新残留账户", async () => {
    state.local = false;
    state.token = "stored-session";
    state.settings.user = { id: "stored-user", token: state.token };
    await mount();
    expect(fetch).not.toHaveBeenCalled();
    expect(state.interceptorToken?.()).toBeUndefined();
    expect(state.token).toBe("stored-session");
  });

  it("keeps reading a legacy token from the secret store without refreshing", async () => {
    state.local = false;
    state.token = "stored-session";
    state.settings.user = { id: "stored-user" };
    const hook = await mount();
    expect(fetch).not.toHaveBeenCalled();
    expect(state.token).toBe("stored-session");
    expect(hook.result.current.settings.user?.token).toBe("stored-session");
  });

  it("does not delete an existing credential when loadUser rejects", async () => {
    state.token = "stored-session";
    state.settings.user = { id: "stored-user", token: "stored-session" };
    const hook = await mount();
    await act(async () => {
      await expect(
        hook.result.current.loadUser("deliberate-login"),
      ).rejects.toThrow(/no longer available/i);
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(state.token).toBe("stored-session");
    expect(hook.result.current.settings.user?.token).toBe("stored-session");
  });

  it.each([false, true])(
    "loadUser 显式拒绝且不写产品凭证（LOCAL_EDITION=%s）",
    async (local) => {
      state.local = local;
      const hook = await mount();
      await act(async () => {
        await expect(
          hook.result.current.loadUser("deliberate-login"),
        ).rejects.toThrow(/no longer available/i);
      });
      expect(fetch).not.toHaveBeenCalled();
      expect(state.token).toBeNull();
      expect(hook.result.current.settings.user?.id).toBeFalsy();
      expect(hook.result.current.settings.user?.token).toBeFalsy();
    },
  );
});

describe("logout after product account retirement", () => {
  it.each([false, true])(
    "never turns a retired login into a native session (LOCAL_EDITION=%s)",
    async (local) => {
      state.local = local;
      const hook = await mount();
      await act(async () => {
        await expect(
          hook.result.current.loadUser("synthetic-session-token"),
        ).rejects.toThrow(/no longer available/i);
      });
      expect(state.token).toBeNull();
      expect(state.lateWrites).toEqual([]);
      expect(state.settings.user?.id).toBeFalsy();
      await act(async () => { await hook.result.current.reloadStore(); });
      expect(hook.result.current.settings.user?.id).toBeFalsy();
    },
  );

  it("ordinary logout still clears a stored legacy session", async () => {
    state.settings.user = { id: "stored-user", token: "stored-session" };
    state.token = "stored-session";
    const hook = await mount();
    await act(async () => { await hook.result.current.updateSettings({ user: null as any }); });
    expect(state.token).toBeNull(); expect(state.settings.user).toBeNull();
  });
});
