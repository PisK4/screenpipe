// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	SettingsProvider,
	createDefaultSettingsObject,
	useSettings,
} from "../use-settings";

const state = vi.hoisted(() => ({
	settings: undefined as any,
	broadcast: undefined as undefined | ((value: any) => void),
}));

vi.mock("@tauri-apps/plugin-store", () => ({
	Store: {
		load: async () => ({
			get: async () => structuredClone(state.settings),
			set: async (_: string, value: unknown) => {
				state.settings = structuredClone(value);
			},
			save: async () => {},
			onKeyChange: async (
				_: string,
				cb: (value: any) => void,
			) => {
				state.broadcast = cb;
				return () => {};
			},
		}),
	},
}));
vi.mock("@tauri-apps/api/path", () => ({ homeDir: async () => "/tmp" }));
vi.mock("@tauri-apps/api/event", () => ({
	listen: async () => () => {},
	emit: async () => {},
}));
vi.mock("@tauri-apps/plugin-os", () => ({ platform: () => "macos" }));
vi.mock("@/lib/api", () => ({
	configureApi: () => {},
	refreshApiConfig: async () => {},
	onUnauthorized: () => () => {},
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
vi.mock("@/lib/auth-guard", () => ({ installAuthInterceptor: () => {} }));

/** 旧 store 的裸对象：只带业务字段与未知键，不带本地化两项。 */
function bare(overrides: Record<string, unknown> = {}) {
	return {
		userGoalCategory: "work",
		customSetting: "keep",
		unknownNested: { keep: true },
		...overrides,
	};
}

async function mount() {
	const hook = renderHook(() => useSettings(), { wrapper: SettingsProvider });
	await waitFor(() => expect(hook.result.current.isSettingsLoaded).toBe(true));
	await waitFor(() => expect(state.broadcast).toBeTypeOf("function"));
	return hook;
}

function expectOtherFieldsPreserved(settings: any) {
	expect(settings.customSetting).toBe("keep");
	expect(settings.unknownNested).toEqual({ keep: true });
}

beforeEach(() => {
	state.settings = undefined;
	state.broadcast = undefined;
});

afterEach(() => {
	cleanup();
});

describe("本地化默认值", () => {
	it("默认对象固定为 system 且不含遥测键", () => {
		const defaults = createDefaultSettingsObject() as any;
		expect(defaults.uiLocale).toBe("system");
		expect("analyticsEnabled" in defaults).toBe(false);
		expect("analyticsId" in defaults).toBe(false);
	});

	it.each([
		{ name: "缺语言", stored: {}, locale: "system" },
		{ name: "显式 en", stored: { uiLocale: "en" }, locale: "en" },
	])("加载时补齐$name，保留其他设置与未知键", async ({ stored, locale }) => {
		state.settings = bare(stored);
		const hook = await mount();

		expect(hook.result.current.settings.uiLocale).toBe(locale);
		expectOtherFieldsPreserved(hook.result.current.settings);
	});

	it("变更通知同样补齐缺失字段，并保留显式值", async () => {
		state.settings = bare({ uiLocale: "en" });
		const hook = await mount();

		await act(async () => {
			state.broadcast?.(bare({}));
		});
		await waitFor(() =>
			expect(hook.result.current.settings.uiLocale).toBe("system"),
		);
		expectOtherFieldsPreserved(hook.result.current.settings);

		await act(async () => {
			state.broadcast?.(bare({ uiLocale: "ja" }));
		});
		await waitFor(() =>
			expect(hook.result.current.settings.uiLocale).toBe("ja"),
		);
		expectOtherFieldsPreserved(hook.result.current.settings);
	});
});
