// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  gateway: vi.fn(),
  fetch: vi.fn(),
  update: vi.fn(),
  settings: { aiPresets: [] as any[], user: { token: "local-test-token" } },
}));
vi.mock("@/lib/hooks/use-settings", () => ({
  DEFAULT_PROMPT: "",
  useSettings: () => ({ settings: mocks.settings, updateSettings: mocks.update }),
}));
vi.mock("@/lib/hooks/use-managed-policy", () => ({ useManagedPolicy: () => ({ isManagedDeployment: false, policy: {} }) }));
vi.mock("@/lib/hooks/use-team", () => ({ useTeam: () => ({ team: null }) }));
vi.mock("@/lib/hooks/use-usage-status", () => ({ useUsageStatus: () => null }));
vi.mock("@/lib/hooks/use-model-upsell-gating", () => ({ useModelUpsellGating: () => false }));
vi.mock("@/lib/acp-rollout", () => ({
  useAcpRolloutEnabled: () => false,
  useSelectableAcpAdapters: () => [],
  filterAcpPresets: (presets: unknown) => presets,
}));
vi.mock("@/lib/ai-gateway-url", () => ({ fetchAiGateway: mocks.gateway }));
vi.mock("@/lib/http/tauri-fetch", () => ({ tauriFetchWithDeadline: mocks.fetch }));
vi.mock("@/lib/utils/tauri", () => ({ commands: {
  piCheck: vi.fn(async () => ({ status: "ok", data: { available: false } })),
  chatgptOauthCheckToken: vi.fn(async () => ({ status: "ok", data: false })),
} }));

import { AIPresets } from "../ai-presets";

const legacy = {
  id: "legacy-cloud",
  provider: "screenpipe-cloud",
  url: "https://api.screenpipe.com/v1",
  model: "auto",
  prompt: "keep my prompt",
  defaultPreset: true,
  maxContextChars: 128000,
};

describe("legacy Cloud preset repair", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.settings.aiPresets = [structuredClone(legacy)];
    vi.stubGlobal("fetch", mocks.fetch);
  });

  it("shows a repair state instead of claiming the Cloud default is configured", () => {
    render(<AIPresets />);
    expect(screen.queryByText("Default preset configured")).not.toBeInTheDocument();
    expect(screen.getByText(/Screenpipe Cloud is no longer available/)).toBeInTheDocument();
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("opens the actual editor without gateway requests and permits choosing a connection", async () => {
    render(<AIPresets />);
    fireEvent.click(screen.getByRole("heading", { name: "legacy-cloud" }));
    await screen.findByRole("heading", { name: "Update preset" });
    await act(async () => {});
    expect(screen.getByText(/Screenpipe Cloud is no longer available/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Screenpipe" })).not.toBeInTheDocument();
    expect(mocks.gateway).not.toHaveBeenCalled();
    expect(mocks.fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Advanced/ }));
    fireEvent.click(screen.getByRole("button", { name: "Use an API key" }));
    expect(await screen.findByLabelText(/URL/i)).toHaveValue("");
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
    expect(mocks.settings.aiPresets[0]).toEqual(legacy);
  });

  it("shows the legacy Cloud preset as Default Preset and allows renaming it", async () => {
    mocks.settings.aiPresets = [{ ...structuredClone(legacy), id: "screenpipe-cloud" }];
    render(<AIPresets />);
    expect(screen.getByRole("heading", { name: "Default Preset" })).toBeInTheDocument();
    expect(screen.queryByText("screenpipe-cloud")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("heading", { name: "Default Preset" }));
    await screen.findByRole("heading", { name: "Update preset" });
    expect(screen.getByLabelText("Preset Name")).toBeEnabled();
  });
});
