// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  gateway: vi.fn(),
  fetch: vi.fn(),
  update: vi.fn(),
  settings: { aiAgents: [] as any[], user: { token: "local-test-token" } },
}));
vi.mock("@/lib/hooks/use-settings", () => ({
  DEFAULT_PROMPT: "",
  useSettings: () => ({ settings: mocks.settings, updateSettings: mocks.update }),
}));
vi.mock("@/lib/hooks/use-team", () => ({ useTeam: () => ({ team: null }) }));
vi.mock("@/lib/acp-rollout", () => ({
  useAcpRolloutEnabled: () => false,
  useSelectableAcpAdapters: () => [],
  filterAcpAgents: (agents: unknown) => agents,
}));
vi.mock("@/lib/ai-gateway-url", () => ({ fetchAiGateway: mocks.gateway }));
vi.mock("@/lib/http/tauri-fetch", () => ({ tauriFetchWithDeadline: mocks.fetch }));
vi.mock("@/lib/utils/tauri", () => ({ commands: {
  piCheck: vi.fn(async () => ({ status: "ok", data: { available: false } })),
  chatgptOauthCheckToken: vi.fn(async () => ({ status: "ok", data: false })),
} }));

import { AIAgents } from "../agents";

const legacy = {
  id: "legacy-cloud",
  provider: "screenpipe-cloud",
  url: "https://api.screenpipe.com/v1",
  model: "auto",
  prompt: "keep my prompt",
  defaultAgent: true,
  maxContextChars: 128000,
};

describe("legacy Cloud agent repair", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.settings.aiAgents = [structuredClone(legacy)];
    vi.stubGlobal("fetch", mocks.fetch);
  });

  it("shows a repair state instead of claiming the Cloud default is configured", () => {
    render(<AIAgents />);
    expect(screen.queryByText("Default agent configured")).not.toBeInTheDocument();
    expect(screen.getByText(/Screenpipe Cloud is no longer available/)).toBeInTheDocument();
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("opens the actual editor without gateway requests and permits choosing a connection", async () => {
    render(<AIAgents />);
    fireEvent.click(screen.getByRole("heading", { name: "legacy-cloud" }));
    await screen.findByRole("heading", { name: "Update agent" });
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
    expect(mocks.settings.aiAgents[0]).toEqual(legacy);
  });

  it("shows the legacy Cloud agent as Default Agent and allows renaming it", async () => {
    mocks.settings.aiAgents = [{ ...structuredClone(legacy), id: "screenpipe-cloud" }];
    render(<AIAgents />);
    expect(screen.getByRole("heading", { name: "Default Agent" })).toBeInTheDocument();
    expect(screen.queryByText("screenpipe-cloud")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("heading", { name: "Default Agent" }));
    await screen.findByRole("heading", { name: "Update agent" });
    // 旧 ID 只读展示；改名只改显示名。
    expect(screen.getByLabelText("Display name")).toBeEnabled();
    expect(screen.getByLabelText("ID")).toHaveValue("screenpipe-cloud");
    expect(screen.getByLabelText("ID")).toHaveAttribute("readonly");
  });
});
