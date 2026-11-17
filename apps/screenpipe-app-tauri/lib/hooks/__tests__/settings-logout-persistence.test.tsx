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
  enterprise: false,
  resolved: true,
  interceptorToken: undefined as undefined | (() => string | undefined),
}));
vi.mock("@/lib/local-edition", () => ({
  get LOCAL_EDITION() { return state.local; },
}));
vi.mock("@/lib/auth-guard", () => ({
  installAuthInterceptor: (getToken: () => string | undefined) => {
    state.interceptorToken = getToken;
  },
}));
vi.mock("../use-is-enterprise-build", () => ({
  invalidateEnterpriseBuildStatus: () => {},
  resolveEnterpriseBuild: async () => state.enterprise,
  isResolvedConsumerBuild: async () => state.resolved && !state.enterprise,
  useEnterpriseBuildStatus: () => ({
    isEnterprise: state.enterprise, resolved: state.resolved, error: false,
  }),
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

function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>(done => { resolve = done; });
  return { promise, resolve };
}
async function mount() {
  const hook = renderHook(() => useSettings(), { wrapper: SettingsProvider });
  await waitFor(() => expect(hook.result.current.isSettingsLoaded).toBe(true));
  return hook;
}
beforeEach(() => {
  state.local = false; state.enterprise = false; state.resolved = true;
  state.interceptorToken = undefined;
  state.settings = { ...createDefaultSettingsObject(), deviceId: "logout-test" };
  state.token = null; state.signedOut = false; state.pauseSave = null;
  state.lateWrites = []; state.deferredWrites = []; state.events.clear();
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ user: {
    id: "test-user", email: "logout@example.test", cloud_subscribed: false,
  } }), { status: 200 })));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("本地版账户后台请求", () => {
  it.each([false, true])("个人模式不刷新残留账户，解析完成=%s", async resolved => {
    state.local = true; state.resolved = resolved;
    state.token = "stored-session";
    state.settings.user = { id: "stored-user", token: state.token };
    await mount();
    expect(fetch).not.toHaveBeenCalled();
    expect(state.interceptorToken?.()).toBeUndefined();
    expect(state.token).toBe("stored-session");
  });

  it("显式登录仍可保存账户", async () => {
    state.local = true;
    const hook = await mount();
    await act(async () => { await hook.result.current.loadUser("deliberate-login"); });
    expect(fetch).toHaveBeenCalled();
    expect(state.token).toBe("deliberate-login");
    expect(hook.result.current.settings.user?.id).toBe("test-user");
  });

  it("解析为 managed 后恢复账户刷新和认证拦截", async () => {
    state.local = true; state.resolved = false;
    state.token = "managed-session";
    state.settings.user = { id: "test-user", token: state.token };
    const hook = await mount();
    expect(fetch).not.toHaveBeenCalled();
    expect(state.interceptorToken?.()).toBeUndefined();
    state.enterprise = true; state.resolved = true;
    hook.rerender();
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    expect(state.interceptorToken?.()).toBe("managed-session");
  });
});

describe("logout during account persistence", () => {
  it.each([false, true])("does not restore the native session after signout (unknown plan=%s)", async unknownPlan => {
    if (unknownPlan) vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({
      user: { id: "test-user", email: "logout@example.test" },
    }), { status: 200 })));
    const hook = await mount();
    const saving = deferred(); const releaseSave = deferred();
    state.pauseSave = async () => { saving.resolve(); await releaseSave.promise; };
    let login!: Promise<void>;
    act(() => { login = hook.result.current.loadUser("synthetic-session-token").catch(() => {}); });
    await act(async () => { await saving.promise; });
    state.signedOut = true;
    let logout!: Promise<void>;
    act(() => { logout = hook.result.current.updateSettings({ user: null as any }); });
    await act(async () => { releaseSave.resolve(); await logout; });
    expect(state.settings.user).toBeNull();
    // Let an incorrectly issued native write finish after logout has completed.
    await act(async () => {
      for (const release of state.deferredWrites) release();
      await login;
    });
    expect(state.token).toBeNull();
    expect(state.lateWrites).toEqual([]);
    expect(state.settings.user).toBeNull();
    await act(async () => { await hook.result.current.reloadStore(); });
    expect(hook.result.current.settings.user).toBeNull();
  });

  it("still persists a deliberate login and clears it on ordinary logout", async () => {
    const hook = await mount();
    await act(async () => { await hook.result.current.loadUser("synthetic-session-token"); });
    expect(state.token).toBe("synthetic-session-token");
    await act(async () => { await hook.result.current.updateSettings({ user: null as any }); });
    expect(state.token).toBeNull(); expect(state.settings.user).toBeNull();
  });
});
