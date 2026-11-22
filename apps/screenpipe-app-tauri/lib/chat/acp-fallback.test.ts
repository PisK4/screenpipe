// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { describe, expect, it, vi } from "vitest";
import {
  applyAcpSwitch,
  planAcpSwitch,
  resolveAcpSwitchTarget,
} from "./acp-fallback";
import type { AIAgent } from "@/lib/utils/tauri";

function deps() {
  return {
    selectAgent: vi.fn(),
    resend: vi.fn(),
    keepPendingText: vi.fn(),
    notifyNoConnection: vi.fn(),
  };
}

const acpAgent = {
  id: "codex",
  provider: "acp",
  model: "codex-acp",
  url: "",
  apiKey: "",
  defaultAgent: true,
  acpAgent: { id: "codex-acp" },
} as unknown as AIAgent;

const hostedAgent = {
  id: "legacy",
  provider: "screenpipe-cloud",
  model: "auto",
  url: "",
  apiKey: null,
  defaultAgent: true,
} as unknown as AIAgent;

const byokAgent = {
  id: "local",
  provider: "custom",
  model: "llama",
  url: "http://127.0.0.1:11434/v1",
  apiKey: "",
  defaultAgent: false,
} as unknown as AIAgent;

const unconfiguredAgent = {
  id: "seeded",
  provider: "custom",
  model: "",
  url: "",
  apiKey: "",
  defaultAgent: true,
} as unknown as AIAgent;

describe("ACP switch-to-default target", () => {
  it("skips a hosted default and lands on the valid BYOK connection", () => {
    expect(
      resolveAcpSwitchTarget([acpAgent, hostedAgent, byokAgent])?.id,
    ).toBe("local");
    expect(planAcpSwitch([acpAgent, hostedAgent, byokAgent], "hello")).toEqual({
      agent: byokAgent,
      resendText: "hello",
      keepPendingText: false,
      pendingText: "hello",
    });
  });

  it("switches to the valid BYOK connection and resends only there", () => {
    const calls = deps();
    applyAcpSwitch(
      planAcpSwitch([acpAgent, hostedAgent, byokAgent], "hello"),
      calls,
    );
    expect(calls.selectAgent).toHaveBeenCalledWith(byokAgent);
    expect(calls.resend).toHaveBeenCalledWith("hello");
    expect(calls.keepPendingText).not.toHaveBeenCalled();
    expect(calls.notifyNoConnection).not.toHaveBeenCalled();
  });

  it("keeps the pending text and guides setup when no usable candidate exists", () => {
    const calls = deps();
    applyAcpSwitch(
      planAcpSwitch([acpAgent, hostedAgent, unconfiguredAgent], "hello"),
      calls,
    );
    expect(calls.selectAgent).not.toHaveBeenCalled();
    // 不得重发到原 ACP 或任何未选择的连接。
    expect(calls.resend).not.toHaveBeenCalled();
    expect(calls.keepPendingText).toHaveBeenCalledWith("hello");
    expect(calls.notifyNoConnection).toHaveBeenCalledOnce();
  });

  it("returns no candidate when only ACP, hosted, or unconfigured agents exist", () => {
    expect(
      resolveAcpSwitchTarget([acpAgent, hostedAgent, unconfiguredAgent]),
    ).toBeNull();
    expect(
      planAcpSwitch([acpAgent, hostedAgent, unconfiguredAgent], "hello"),
    ).toEqual({
      agent: null,
      resendText: null,
      keepPendingText: true,
      pendingText: "hello",
    });
  });

  it("prefers a usable default over another non-ACP agent", () => {
    const other = { ...byokAgent, id: "other", defaultAgent: false };
    const defaultByok = { ...byokAgent, id: "default-byok", defaultAgent: true };
    expect(
      resolveAcpSwitchTarget([other, defaultByok, acpAgent])?.id,
    ).toBe("default-byok");
  });

  it("does not resend when there is no pending text", () => {
    expect(planAcpSwitch([byokAgent], "   ")).toEqual({
      agent: byokAgent,
      resendText: null,
      keepPendingText: false,
      pendingText: "",
    });
  });
});
