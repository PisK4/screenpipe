// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { describe, expect, it, vi } from "vitest";
import {
  applyAcpSwitch,
  planAcpSwitch,
  resolveAcpSwitchTarget,
} from "./acp-fallback";
import type { AIPreset } from "@/lib/utils/tauri";

function deps() {
  return {
    selectPreset: vi.fn(),
    resend: vi.fn(),
    keepPendingText: vi.fn(),
    notifyNoConnection: vi.fn(),
  };
}

const acpPreset = {
  id: "codex",
  provider: "acp",
  model: "codex-acp",
  url: "",
  apiKey: "",
  defaultPreset: true,
  acpAgent: { id: "codex-acp" },
} as unknown as AIPreset;

const hostedPreset = {
  id: "legacy",
  provider: "screenpipe-cloud",
  model: "auto",
  url: "",
  apiKey: null,
  defaultPreset: true,
} as unknown as AIPreset;

const byokPreset = {
  id: "local",
  provider: "custom",
  model: "llama",
  url: "http://127.0.0.1:11434/v1",
  apiKey: "",
  defaultPreset: false,
} as unknown as AIPreset;

const unconfiguredPreset = {
  id: "seeded",
  provider: "custom",
  model: "",
  url: "",
  apiKey: "",
  defaultPreset: true,
} as unknown as AIPreset;

describe("ACP switch-to-default target", () => {
  it("skips a hosted default and lands on the valid BYOK connection", () => {
    expect(
      resolveAcpSwitchTarget([acpPreset, hostedPreset, byokPreset])?.id,
    ).toBe("local");
    expect(planAcpSwitch([acpPreset, hostedPreset, byokPreset], "hello")).toEqual({
      preset: byokPreset,
      resendText: "hello",
      keepPendingText: false,
      pendingText: "hello",
    });
  });

  it("switches to the valid BYOK connection and resends only there", () => {
    const calls = deps();
    applyAcpSwitch(
      planAcpSwitch([acpPreset, hostedPreset, byokPreset], "hello"),
      calls,
    );
    expect(calls.selectPreset).toHaveBeenCalledWith(byokPreset);
    expect(calls.resend).toHaveBeenCalledWith("hello");
    expect(calls.keepPendingText).not.toHaveBeenCalled();
    expect(calls.notifyNoConnection).not.toHaveBeenCalled();
  });

  it("keeps the pending text and guides setup when no usable candidate exists", () => {
    const calls = deps();
    applyAcpSwitch(
      planAcpSwitch([acpPreset, hostedPreset, unconfiguredPreset], "hello"),
      calls,
    );
    expect(calls.selectPreset).not.toHaveBeenCalled();
    // 不得重发到原 ACP 或任何未选择的连接。
    expect(calls.resend).not.toHaveBeenCalled();
    expect(calls.keepPendingText).toHaveBeenCalledWith("hello");
    expect(calls.notifyNoConnection).toHaveBeenCalledOnce();
  });

  it("returns no candidate when only ACP, hosted, or unconfigured presets exist", () => {
    expect(
      resolveAcpSwitchTarget([acpPreset, hostedPreset, unconfiguredPreset]),
    ).toBeNull();
    expect(
      planAcpSwitch([acpPreset, hostedPreset, unconfiguredPreset], "hello"),
    ).toEqual({
      preset: null,
      resendText: null,
      keepPendingText: true,
      pendingText: "hello",
    });
  });

  it("prefers a usable default over another non-ACP preset", () => {
    const other = { ...byokPreset, id: "other", defaultPreset: false };
    const defaultByok = { ...byokPreset, id: "default-byok", defaultPreset: true };
    expect(
      resolveAcpSwitchTarget([other, defaultByok, acpPreset])?.id,
    ).toBe("default-byok");
  });

  it("does not resend when there is no pending text", () => {
    expect(planAcpSwitch([byokPreset], "   ")).toEqual({
      preset: byokPreset,
      resendText: null,
      keepPendingText: false,
      pendingText: "",
    });
  });
});
