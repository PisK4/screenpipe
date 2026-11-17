// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import React from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const mocks = vi.hoisted(() => ({ local: false, init: vi.fn(), optIn: vi.fn(), optOut: vi.fn() }));
vi.mock("@/lib/local-edition", () => ({ get LOCAL_EDITION() { return mocks.local; } }));
vi.mock("posthog-js", () => ({ default: { init: mocks.init, opt_in_capturing: mocks.optIn, opt_out_capturing: mocks.optOut } }));
vi.mock("posthog-js/react", () => ({ PostHogProvider: ({ children }: any) => children }));
vi.mock("next/navigation", () => ({ usePathname: () => "/home" }));
vi.mock("nuqs/adapters/next/app", () => ({ NuqsAdapter: ({ children }: any) => children }));
vi.mock("framer-motion", () => ({ MotionConfig: ({ children }: any) => children }));
vi.mock("@tanstack/react-query", () => ({ QueryClientProvider: ({ children }: any) => children }));
vi.mock("@/lib/query-client", () => ({ queryClient: {} }));
vi.mock("@/lib/hooks/use-settings", () => ({ SettingsProvider: ({ children }: any) => children }));
vi.mock("@/lib/i18n/provider", () => ({ LocalizationProvider: ({ children }: any) => children }));
vi.mock("@/lib/i18n/rollout-sync", () => ({ LocalizationRolloutSync: () => null }));
vi.mock("@/lib/hooks/use-managed-policy", () => ({ ManagedPolicyProvider: ({ children }: any) => children }));
vi.mock("@/components/theme-provider", () => ({ ThemeProvider: ({ children }: any) => children }));
vi.mock("@/lib/hooks/use-permission-monitor", () => ({ PermissionMonitorProvider: ({ children }: any) => children }));
vi.mock("@/lib/auth-guard", () => ({ AuthGuard: ({ children }: any) => children }));
vi.mock("@/components/app-entitlement-gate", () => ({ AppEntitlementGate: ({ children }: any) => children }));
vi.mock("@/lib/hooks/use-changelog-dialog", () => ({ ChangelogDialogProvider: ({ children }: any) => children }));
vi.mock("@/components/feature-flag-account-sync", () => ({ FeatureFlagAccountSync: () => null }));
vi.mock("@/components/workflows/rollout-sync", () => ({ WorkflowsRolloutSync: () => null }));
vi.mock("@/components/update-banner", () => ({ useUpdateListener: () => {} }));
vi.mock("@/components/deeplink-handler", () => ({ DeeplinkHandler: () => null }));
vi.mock("@/components/live-view-onboarding-follow-up", () => ({ LiveViewOnboardingFollowUp: () => null }));
vi.mock("@/components/background-pipe-allowance-notifier", () => ({ BackgroundPipeAllowanceNotifier: () => null }));
vi.mock("@/components/desktop-remote-control", () => ({ DesktopRemoteControl: () => null }));
vi.mock("@/lib/utils/tauri", () => ({ commands: { getEnv: async () => "not_required" } }));
vi.mock("@/lib/analytics-id", () => ({ readCachedAnalyticsId: () => null, readCachedAnalyticsEnabled: () => true }));
vi.mock("@/lib/analytics/app-version-property", () => ({ registerAppVersionProperty: async () => {} }));
vi.mock("@/lib/telemetry-env", () => ({ resolveTelemetryDisabledByEnv: async () => false }));
vi.mock("@tauri-apps/api/app", () => ({ getVersion: async () => "test" }));

import { Providers } from "./providers";

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("TAURI_ENV_DEBUG", "false");
  vi.stubEnv("NEXT_PUBLIC_SCREENPIPE_E2E", "false");
  vi.stubEnv("NEXT_PUBLIC_SCREENPIPE_WEB_DEV", "");
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

test.each([true, false])("本地版 %s 时实际挂载 Providers 并核对初始化调用", async local => {
  mocks.local = local;
  render(<Providers><p>应用已挂载</p></Providers>);
  await waitFor(() => expect(screen.getByText("应用已挂载")).toBeVisible());
  expect(mocks.init).toHaveBeenCalledTimes(local ? 0 : 1);
  expect(mocks.optIn).toHaveBeenCalledTimes(local ? 0 : 1);
  expect(mocks.optOut).not.toHaveBeenCalled();
});
