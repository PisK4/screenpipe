// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import React from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/home" }));
vi.mock("nuqs/adapters/next/app", () => ({ NuqsAdapter: ({ children }: any) => children }));
vi.mock("framer-motion", () => ({ MotionConfig: ({ children }: any) => children }));
vi.mock("@tanstack/react-query", () => ({ QueryClientProvider: ({ children }: any) => children }));
vi.mock("@/lib/query-client", () => ({ queryClient: {} }));
vi.mock("@/lib/hooks/use-settings", () => ({ SettingsProvider: ({ children }: any) => children }));
vi.mock("@/lib/i18n/provider", () => ({ LocalizationProvider: ({ children }: any) => children }));
vi.mock("@/lib/hooks/use-managed-policy", () => ({ ManagedPolicyProvider: ({ children }: any) => children }));
vi.mock("@/components/theme-provider", () => ({ ThemeProvider: ({ children }: any) => children }));
vi.mock("@/lib/hooks/use-permission-monitor", () => ({ PermissionMonitorProvider: ({ children }: any) => children }));
vi.mock("@/lib/auth-guard", () => ({ AuthGuard: ({ children }: any) => children }));
vi.mock("@/components/app-entitlement-gate", () => ({ AppEntitlementGate: ({ children }: any) => children }));
vi.mock("@/lib/hooks/use-changelog-dialog", () => ({ ChangelogDialogProvider: ({ children }: any) => children }));
vi.mock("@/components/update-banner", () => ({ useUpdateListener: () => {} }));
vi.mock("@/components/deeplink-handler", () => ({ DeeplinkHandler: () => null }));
vi.mock("@/components/live-view-onboarding-follow-up", () => ({ LiveViewOnboardingFollowUp: () => null }));
vi.mock("@/components/background-pipe-allowance-notifier", () => ({ BackgroundPipeAllowanceNotifier: () => null }));
vi.mock("@/lib/utils/tauri", () => ({ commands: { getEnv: async () => "not_required" } }));

import { Providers } from "./providers";

beforeEach(() => {
  vi.clearAllMocks();
});
afterEach(() => { cleanup(); });

test("挂载 Providers 并渲染应用子树", async () => {
  render(<Providers><p>应用已挂载</p></Providers>);
  await waitFor(() => expect(screen.getByText("应用已挂载")).toBeVisible());
});