// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PiSendTransportOptions } from "../pi-types";

const mocks = vi.hoisted(() => ({ piInfo: vi.fn(), piStart: vi.fn(), piPrompt: vi.fn() }));
vi.mock("@/lib/utils/tauri", () => ({ commands: mocks }));
vi.mock("@/components/ui/use-toast", () => ({ toast: vi.fn() }));
vi.mock("@/lib/chat/pi-project-dir", () => ({ piProjectDirForSession: async () => "/tmp/provider-selection" }));
vi.mock("../use-pi-live-send", () => ({ usePiLiveSendControls: () => ({ handleStop: vi.fn(), openConnectionSetup: vi.fn() }) }));
vi.mock("../use-pi-message-queue-transport", () => ({ createPiMessageQueueTransport: () => ({ enqueuePiMessage: vi.fn() }) }));
vi.mock("../use-pi-steering-transport", () => ({ usePiSteeringTransport: () => ({ clearPendingSteerTransportState: vi.fn() }) }));
vi.mock("../pi-message-preparation", () => ({
  foldAttachedDocsIntoMessage: ({ trimmed }: { trimmed: string }) => ({ outgoingMessage: trimmed, attachmentMetadata: [] }),
  externalizePreparedMessageIfNeeded: async (input: unknown) => input,
}));

import { usePiSendTransport } from "../use-pi-send-transport";

const alternative = { id: "other-provider", provider: "custom", model: "other-model", url: "http://127.0.0.1:1/v1" };

function options(activePreset: unknown): PiSendTransportOptions {
  return {
    activePreset,
    settings: { aiPresets: [activePreset, alternative].filter(Boolean), user: {} },
    buildProviderConfig: (preset: unknown) => preset ?? null,
    canChat: true,
    autoSendBypassRef: { current: true },
    attachedDocsRef: { current: [] },
    pastedImages: [],
    messages: [],
    piSessionIdRef: { current: "provider-selection" },
    piPresetSwitchPromiseRef: { current: null },
    piStartInFlightRef: { current: false },
    piMessageIdRef: { current: null },
    forceQueueModeRef: { current: false },
    sendDispatchInFlightRef: { current: false },
    sendMessageRef: { current: null },
    lastUserMessageRef: { current: "" },
    inputRef: { current: null },
    resolveComposerMentions: async (input: string) => ({ modelInput: input }),
    setPiInfo: vi.fn(),
    setPiStarting: vi.fn(),
    setInput: vi.fn(),
    setIsLoading: vi.fn(),
    setIsStreaming: vi.fn(),
  } as unknown as PiSendTransportOptions;
}

describe("Chat keeps the selected provider on startup failure", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.piInfo.mockResolvedValue({ status: "ok", data: { running: false, pid: null } });
    mocks.piStart.mockResolvedValue({ status: "error", error: "Configure an AI connection in Settings → AI presets." });
  });

  it.each([
    { id: "legacy", provider: "screenpipe-cloud", model: "auto", url: "" },
    { id: "unconfigured", provider: "custom", model: "", url: "" },
    { id: "byok", provider: "custom", model: "chosen-model", url: "http://127.0.0.1:2/v1" },
  ])("does not try another connection after $id fails", async (preset) => {
    const { result } = renderHook(() => usePiSendTransport(options(preset)));
    await act(async () => { await result.current.sendMessage("private message"); });
    expect(mocks.piStart).toHaveBeenCalledTimes(1);
    expect(mocks.piStart.mock.calls[0][3]).toEqual(preset);
    expect(mocks.piPrompt).not.toHaveBeenCalled();
  });

  it("does not select another connection when the selected preset is missing", async () => {
    const { result } = renderHook(() => usePiSendTransport(options(undefined)));
    await act(async () => { await result.current.sendMessage("private message"); });
    expect(mocks.piStart).not.toHaveBeenCalled();
    expect(mocks.piPrompt).not.toHaveBeenCalled();
  });
});
