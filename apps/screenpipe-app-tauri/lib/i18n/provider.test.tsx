// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import type { ReactNode } from "react";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SettingsProvider, useSettings } from "@/lib/hooks/use-settings";
import {
	LocalizationProvider,
	useLocalizationEnabled,
	useUiLocale,
} from "./provider";

const state = vi.hoisted(() => ({
	settings: undefined as any,
	broadcast: undefined as undefined | ((value: any) => void),
}));

vi.mock("@/lib/i18n/generated.json", () => ({
	default: {
		mode: "test",
		revision: "test",
		defaultLocale: "en",
		locales: ["ja", "zh-CN"],
		translations: { en: {}, ja: {}, "zh-CN": {} },
		native: {},
		coverage: {},
		fallbacks: {},
		causes: [],
	},
}));
vi.mock("gt-react", () => ({
	GTProvider: ({ children }: { children: ReactNode }) => children,
	initializeGT: () => {},
	getLocaleProperties: (locale: string) => ({ nativeName: locale }),
	msg: (message: string) => message,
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
vi.mock("@tauri-apps/plugin-os", () => ({
	platform: () => "macos",
	locale: async () => "ja-JP",
}));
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

function bare(overrides: Record<string, unknown> = {}) {
	return {
		userGoalCategory: "work",
		customSetting: "keep",
		unknownNested: { keep: true },
		...overrides,
	};
}

function wrapper({ children }: { children: ReactNode }) {
	return (
		<SettingsProvider>
			<LocalizationProvider>{children}</LocalizationProvider>
		</SettingsProvider>
	);
}

function useProbe() {
	const { settings, isSettingsLoaded } = useSettings();
	return {
		settings,
		isSettingsLoaded,
		enabled: useLocalizationEnabled(),
		locale: useUiLocale(),
	};
}

async function mount() {
	const hook = renderHook(() => useProbe(), { wrapper });
	await waitFor(() =>
		expect(hook.result.current.isSettingsLoaded).toBe(true),
	);
	await waitFor(() => expect(state.broadcast).toBeTypeOf("function"));
	return hook;
}

beforeEach(() => {
	state.settings = undefined;
	state.broadcast = undefined;
});

afterEach(() => {
	cleanup();
});

describe("LocalizationProvider", () => {
	it("启用时保留显式语言", async () => {
		state.settings = bare({
			uiLocale: "ja",
			uiLocalizationEnabled: true,
		});
		const hook = await mount();

		await waitFor(() => expect(hook.result.current.enabled).toBe(true));
		expect(hook.result.current.locale).toBe("ja");
	});

	it("显式 false 关闭本地化并回落到默认语言", async () => {
		state.settings = bare({
			uiLocale: "ja",
			uiLocalizationEnabled: false,
		});
		const hook = await mount();

		expect(hook.result.current.enabled).toBe(false);
		expect(hook.result.current.locale).toBe("en");
	});

	it("缺字段回落为启用，system 跟随系统语言", async () => {
		state.settings = bare({});
		const hook = await mount();

		await waitFor(() => expect(hook.result.current.enabled).toBe(true));
		await waitFor(() => expect(hook.result.current.locale).toBe("ja"));
		expect(hook.result.current.settings.customSetting).toBe("keep");
		expect(hook.result.current.settings.unknownNested).toEqual({
			keep: true,
		});
	});

	it("变更通知后重新计算启用状态与语言", async () => {
		state.settings = bare({
			uiLocale: "ja",
			uiLocalizationEnabled: false,
		});
		const hook = await mount();
		expect(hook.result.current.enabled).toBe(false);

		await act(async () => {
			state.broadcast?.(bare({ uiLocale: "ja" }));
		});
		await waitFor(() => expect(hook.result.current.enabled).toBe(true));
		expect(hook.result.current.locale).toBe("ja");
		expect(hook.result.current.settings.customSetting).toBe("keep");
	});
});
