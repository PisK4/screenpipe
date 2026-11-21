// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { execFileSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { checkF9Screenshot, finishF9Probe, readF9CaptureCounts, validateF9Storage } from "../fixtures/f9-focus-checks.js";
import { E2E_DATA_DIR, E2E_RUN_ID, getAppPath, getAppPid } from "../helpers/app-launcher.js";
import { authHeaders, getLocalApiConfig, waitForLocalApi, type LocalApiConfig } from "../helpers/api-utils.js";
import { invokeOrThrow, showWindow, waitForWindowHandle, waitForWindowUrl } from "../helpers/tauri.js";
import { waitForAppReady } from "../helpers/test-utils.js";

interface ChatState {
  processId: number;
  windowId: number;
  label: string;
  visible: boolean;
  minimized: boolean;
  alpha: number;
  keyWindow: boolean;
  onActiveSpace: boolean;
  activationAllowed: boolean;
  sizePx: { width: number; height: number };
  scaleFactor: number;
  observedAtMs: number;
}
interface AXObservation {
  axFocusStatus: number;
  focusedControl: string | null;
  focused: { role?: string; title?: string; description?: string };
  controls: Array<{ name: string; role: string }>;
}
interface Navigation {
  tabId: string;
  owner: string;
  url: string;
}

const enabled = process.platform === "darwin" && process.env.SCREENPIPE_E2E_F9_FOCUS === "1";
const helper = resolve(import.meta.dirname, "../helpers/macos-f9-focus.swift");
const evidenceDir = join(E2E_DATA_DIR, "f9-native-focus");
const toolbar = ["Browser back", "Browser forward", "Browser address", "Browser session cookies", "Reload page"];

// 默认测试只跳过本 spec；必须由专用 wrapper 明确选择真实桌面交互。
(enabled ? describe : describe.skip)("SDD008 F9 真实 BrowserSidebar 原生焦点", function () {
  this.timeout(480_000);

  it("在无采集实例中记录亮暗主题的正反向 Tab、AX 名称与窗口图", async () => {
    let restoreActivation: boolean | undefined;
    let tabId: string | undefined;
    let apiConfig: LocalApiConfig | undefined;
    let failure: { error: unknown } | undefined;
    const evidence: Array<Record<string, unknown>> = [];
    let result = "blocked";
    const append = (entry: Record<string, unknown>) => {
      evidence.push({ at: new Date().toISOString(), ...entry });
      writeFileSync(join(evidenceDir, "evidence.json"), JSON.stringify({ runId: E2E_RUN_ID, result, evidence }, null, 2));
    };
    const assertNoCapture = async (phase: string) => {
      if ((await browser.getWindowHandles()).includes("permission-recovery")) throw new Error("F9 blocked: 出现权限恢复窗口");
      expect(await invokeOrThrow<boolean>("plugin:e2e|capture_session_running")).toBe(false);
      const index = validateF9Storage(E2E_DATA_DIR);
      append({ phase, storageIndex: index, captureSessionRunning: false });
      if (!apiConfig) throw new Error("F9 blocked: 隔离 API 配置尚未读取");
      const rows = await readF9CaptureCounts(apiConfig, Number(process.env.SCREENPIPE_PORT), entry => append({ phase, ...entry }));
      append({ phase, captureSessionRunning: false, counts: rows });
      expect(rows).toEqual([{ frames: 0, audio_chunks: 0, ui_events: 0 }]);
      const log = readFileSync(join(E2E_DATA_DIR, "app.log"), "utf8");
      expect(log).toContain("Server started without capture");
      expect(log).not.toMatch(/Starting capture session|Starting UI event capture|UI event recording started successfully/);
    };
    const nativeState = () => invokeOrThrow<ChatState>("plugin:e2e|e2e_chat_window_state");
    const validateNative = (state: ChatState) => {
      expect(state.processId).toBe(getAppPid());
      expect(state.windowId).toBeGreaterThan(0);
      expect(state).toMatchObject({ label: "chat", visible: true, minimized: false, keyWindow: true, onActiveSpace: true, activationAllowed: true });
      expect(state.alpha).toBeGreaterThan(0.95);
      expect(state.observedAtMs).toBeLessThanOrEqual(Date.now());
      expect(Date.now() - state.observedAtMs).toBeLessThan(5000);
    };
    const observe = async (action: "observe" | "click-new-tab" | "click-address" | "tab" | "shift-tab"): Promise<AXObservation> => {
      const state = await nativeState();
      validateNative(state);
      writeFileSync(join(E2E_DATA_DIR, "f9-native-state.json"), JSON.stringify({ ...state, harnessObservedAtMs: Date.now() }));
      const raw = execFileSync("/usr/bin/swift", [helper, "--pid", String(state.processId), "--window", String(state.windowId),
        "--run-root", E2E_DATA_DIR, "--app", getAppPath(), "--action", action], { encoding: "utf8", timeout: 20_000 });
      const observation = JSON.parse(raw) as AXObservation;
      append({ action, state, observation });
      return observation;
    };
    const capture = async (name: string) => {
      const state = await nativeState();
      validateNative(state);
      const file = join(evidenceDir, `${name}.png`);
      // 窗口刚完成尺寸/层级切换时 WindowServer 偶尔拒绝 -l 截图，短暂重试即可
      let lastError: unknown;
      for (let attempt = 0; attempt < 4; attempt++) {
        try {
          execFileSync("/usr/sbin/screencapture", ["-x", "-o", "-l", String(state.windowId), file], { timeout: 10_000 });
          lastError = undefined;
          break;
        } catch (error) {
          lastError = error;
          await browser.pause(400);
        }
      }
      if (lastError) throw lastError;
      const png = readFileSync(file);
      const dimensions = checkF9Screenshot(png, state.sizePx);
      append({ screenshot: `${name}.png`, sha256: createHash("sha256").update(png).digest("hex"), windowId: state.windowId, dimensions });
    };
    const setTheme = async (theme: "light" | "dark") => {
      const rid = await invokeOrThrow<number | null>("plugin:store|get_store", { path: join(E2E_DATA_DIR, "store.bin") });
      if (rid == null) throw new Error("F9 blocked: 隔离 settings store 未加载");
      const [settings, exists] = await invokeOrThrow<[Record<string, unknown>, boolean]>("plugin:store|get", { rid, key: "settings" });
      if (!exists) throw new Error("F9 blocked: settings 不存在");
      await invokeOrThrow("plugin:store|set", { rid, key: "settings", value: { ...settings, uiLocale: "en", uiTheme: theme } });
      const [stored] = await invokeOrThrow<[Record<string, unknown>, boolean]>("plugin:store|get", { rid, key: "settings" });
      expect(stored).toMatchObject({ uiLocale: "en", uiTheme: theme });
      append({ requestedTheme: theme, note: "设置已读回；Chat 实际主题由窗口图复核，不拿 Search DOM 代替" });
    };

    expect(process.env.SCREENPIPE_E2E_SEED).toBe("onboarding,no-recording,no-capture");
    expect(E2E_RUN_ID.startsWith("f9-")).toBe(true);
    expect(realpathSync(E2E_DATA_DIR)).toBe(E2E_DATA_DIR);
    expect(JSON.parse(readFileSync(join(E2E_DATA_DIR, ".e2e-run-owner.json"), "utf8")).runId).toBe(E2E_RUN_ID);
    mkdirSync(evidenceDir);
    append({ phase: "start", app: getAppPath(), pid: getAppPid() });
    try {
      await waitForAppReady();
      const config = await getLocalApiConfig();
      apiConfig = config;
      expect(config.port).toBe(Number(process.env.SCREENPIPE_PORT));
      expect(config.port).not.toBe(3030);
      await waitForLocalApi(config.port);
      const health = await fetch(`http://127.0.0.1:${config.port}/health`, { headers: authHeaders(config.key) });
      expect(health.ok).toBe(true);
      await assertNoCapture("before-activation-1");
      await browser.pause(300);
      await assertNoCapture("before-activation-2");
      await setTheme("light");

      await showWindow({ Search: { query: null } });
      await waitForWindowHandle("search");
      await browser.switchToWindow("search");
      await waitForWindowUrl("/search");
      const installed = await browser.executeAsync((done: (ok: boolean) => void) => {
        const g = globalThis as any;
        const listen = g.__TAURI__?.event?.listen;
        if (typeof listen !== "function") { done(false); return; }
        g.__f9Navigations = [];
        g.__f9Sessions = [];
        void Promise.all([
          listen("owned-browser:navigate", (event: { payload: unknown }) => g.__f9Navigations.push(event.payload)),
          listen("chat-current-session", (event: { payload: unknown }) => g.__f9Sessions.push(event.payload)),
        ]).then(() => done(true)).catch(() => done(false));
      });
      expect(installed).toBe(true);
      await showWindow("Chat");
      await waitForWindowHandle("chat");
      restoreActivation = (await nativeState()).activationAllowed;
      await invokeOrThrow("plugin:e2e|e2e_set_activation_allowed", { allowed: true });
      await invokeOrThrow("show_window_activated", { window: "Chat" });
      await browser.switchToWindow("chat");
      await waitForWindowUrl("/chat");
      await browser.waitUntil(() => browser.execute(() => document.documentElement.classList.contains("light")), { timeout: 10_000 });
      const monitor = await invokeOrThrow<{ workArea: { position: { x: number; y: number }; size: { width: number; height: number } }; scaleFactor: number } | null>("plugin:window|current_monitor");
      if (!monitor || !Number.isFinite(monitor.scaleFactor) || monitor.scaleFactor <= 0) throw new Error("F9 blocked: 无有效工作区");
      const { workArea, scaleFactor } = monitor;
      const width = Math.min(1100, workArea.size.width / scaleFactor);
      const height = Math.min(800, workArea.size.height / scaleFactor);
      if (width < 1000 || height < 650) throw new Error("F9 blocked: 工作区不足以展示完整工具栏");
      await invokeOrThrow("plugin:window|set_size", { label: "chat", value: { Logical: { width, height } } });
      await invokeOrThrow("plugin:window|set_position", { label: "chat", value: { Logical: {
        x: (workArea.position.x + (workArea.size.width - width * scaleFactor) / 2) / scaleFactor,
        y: (workArea.position.y + (workArea.size.height - height * scaleFactor) / 2) / scaleFactor,
      } } });
      const chatsDir = await invokeOrThrow<string>("get_chats_dir");
      expect(realpathSync(chatsDir)).toBe(join(E2E_DATA_DIR, "chats"));
      const conversationId = randomUUID();
      const now = Date.now();
      writeFileSync(join(chatsDir, `${conversationId}.json`), JSON.stringify({ id: conversationId, title: "F9 synthetic focus fixture", titleSource: "fallback", kind: "chat",
        createdAt: now - 2, updatedAt: now, messages: [{ id: randomUUID(), role: "user", content: "Synthetic local browser focus check; no provider request.", timestamp: now - 1 },
          { id: randomUUID(), role: "assistant", content: "The blank browser tab is reserved for keyboard focus evidence.", timestamp: now }] }));
      await browser.waitUntil(async () => {
        await invokeOrThrow("plugin:event|emit", { event: "chat-load-conversation", payload: { conversationId, targetWindow: "chat" } });
        return browser.execute((id: string) => (globalThis as any).__e2eOwnedBrowserNavigateReady?.conversationId === id, conversationId);
      }, { timeout: 10_000, interval: 250 });
      await browser.execute(() => window.dispatchEvent(new CustomEvent("screenpipe:browser-sidebar-toggle", {
        detail: { action: "show" },
      })));
      await $("button[aria-label='New browser tab']").waitForDisplayed();
      await browser.switchToWindow("search");
      await browser.waitUntil(() => browser.execute((id: string) => (globalThis as any).__f9Sessions.some((session: { id: string }) => session.id === id), conversationId), { timeout: 10_000 });
      await invokeOrThrow("show_window_activated", { window: "Chat" });
      await browser.waitUntil(async () => { const state = await nativeState(); return state.visible && state.keyWindow && state.onActiveSpace; }, { timeout: 5000 });
      const initial = await observe("observe");
      expect(initial.controls.some(control => control.name === "New browser tab")).toBe(true);
      await capture("00-light-before-tab");
      await observe("click-new-tab");
      let navigation: Navigation | undefined;
      await browser.waitUntil(async () => {
        navigation = await browser.execute((id: string) => (globalThis as any).__f9Navigations.find((nav: Navigation) => nav.owner === id && nav.tabId?.startsWith("tab-")), conversationId);
        return Boolean(navigation);
      }, { timeout: 10_000 });
      expect(navigation).toMatchObject({ owner: conversationId, url: "about:blank" });
      tabId = navigation!.tabId;
      await browser.waitUntil(async () => {
        const state = await invokeOrThrow<{ attached: boolean; visible: boolean; parent: string; url: string } | null>("plugin:e2e|owned_browser_tab_snapshot", { tabId });
        return state?.attached === true && state.visible === true && state.parent === "chat" && state.url === "about:blank";
      }, { timeout: 10_000 });
      append({ phase: "child-attached", navigation, snapshot: await invokeOrThrow("plugin:e2e|owned_browser_tab_snapshot", { tabId }) });

      for (const theme of ["light", "dark"] as const) {
        await setTheme(theme);
        await observe("click-address");
        await browser.pause(150);
        let observation = await observe("observe");
        expect(observation.axFocusStatus).toBe(0);
        expect(observation.focusedControl).toBe("Browser address");
        expect(observation.focused.role).toBe("AXTextField");
        for (const name of toolbar) expect(observation.controls.some(control => control.name === name)).toBe(true);
        await capture(`${theme}-00-address-pointer`);
        await observe("shift-tab");
        await browser.pause(100);
        expect((await observe("observe")).focusedControl).toBe("Browser forward");
        await observe("shift-tab");
        await browser.pause(100);
        expect((await observe("observe")).focusedControl).toBe("Browser back");
        await capture(`${theme}-01-back`);
        for (let index = 1; index < toolbar.length; index++) {
          await observe("tab");
          await browser.pause(100);
          observation = await observe("observe");
          expect(observation.focusedControl).toBe(toolbar[index]);
          await capture(`${theme}-0${index + 1}-forward`);
        }
        for (let index = toolbar.length - 2; index >= 0; index--) {
          await observe("shift-tab");
          await browser.pause(100);
          observation = await observe("observe");
          expect(observation.focusedControl).toBe(toolbar[index]);
          await capture(`${theme}-reverse-${index}`);
        }
      }
      result = "keyboard-sequence-recorded-visual-review-required";
      append({ phase: "sequence-recorded", note: "必须另行实际查看窗口图中的焦点环；此退出状态不代表 T030 通过" });
    } catch (error) {
      failure = { error };
      result = "blocked";
      append({ phase: "blocked", error: String(error) });
    } finally {
      await finishF9Probe([
        { phase: "after-probe", run: () => assertNoCapture("after-probe") },
        { phase: "close-tab", run: async () => {
          if (tabId) await invokeOrThrow("plugin:e2e|owned_browser_tab_control", { tabId, action: "close" });
        } },
        { phase: "restore-activation", run: async () => {
          if (restoreActivation !== undefined) await invokeOrThrow("plugin:e2e|e2e_set_activation_allowed", { allowed: restoreActivation });
        } },
      ], (phase, error) => {
        result = "blocked";
        append({ phase: "cleanup-blocked", cleanupPhase: phase, error: String(error) });
      }, failure);
    }
  });
});
