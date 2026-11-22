// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { describe, expect, it } from "vitest";
import { resolveImportedChatAgent, type ImportedAgentConversation } from "./imported-chat-agent";
import { parseCodexTranscript, parseClaudeCodeTranscript } from "./external-chat-parser";
import type { AIAgent } from "@/lib/utils/tauri";

const codex: ImportedAgentConversation = {
  importedFrom: { source: "codex", sourceId: "demo", importedAt: 1,
    config: { model: "gpt-5.4", reasoningEffort: "high" } },
};
const cloud: AIAgent = {
  id: "cloud", provider: "screenpipe-cloud", model: "auto", apiKey: null,
  prompt: "", maxContextChars: 1000, defaultAgent: true,
};
const jsonl = (...records: object[]) => records.map(r => JSON.stringify(r)).join("\n");

describe("imported chat agents", () => {
  it("creates a Codex account agent with the transcript's model and effort without changing the default", () => {
    const result = resolveImportedChatAgent(codex, [cloud], true)!;
    expect(result.created).toBe(true);
    expect(result.agent).toMatchObject({ provider: "acp", defaultAgent: false,
      acpAgent: { id: "codex-acp", useScreenpipeCloud: false,
        config: { model: "gpt-5.4", reasoning_effort: "high" } } });
    expect(cloud.defaultAgent).toBe(true);
  });

  it("reuses an exact configuration but leaves other chats' agents untouched", () => {
    const first = resolveImportedChatAgent(codex, [cloud], true)!.agent;
    expect(resolveImportedChatAgent(codex, [cloud, first], true)).toEqual({ agent: first, created: false });
    const changed = { ...codex, importedFrom: { ...codex.importedFrom!, config: { model: "gpt-5.4", reasoningEffort: "low" } } };
    const next = resolveImportedChatAgent(changed, [cloud, first], true)!;
    expect(next.created).toBe(true);
    expect(next.agent.id).not.toBe(first.id);
    expect(first.acpAgent?.config?.reasoning_effort).toBe("high");
  });

  it("preserves an explicit Cloud switch and recreates a deleted source agent", () => {
    expect(resolveImportedChatAgent({ ...codex, agentId: cloud.id }, [cloud], true))
      .toEqual({ agent: cloud, created: false });
    expect(resolveImportedChatAgent({ ...codex, agentId: "deleted" }, [cloud], true)?.created).toBe(true);
  });

  it("does not reuse cloud-routed or custom-command agents for source-account chats", () => {
    const first = resolveImportedChatAgent(codex, [], true)!.agent;
    for (const overrides of [{ useScreenpipeCloud: true }, { command: "/custom/agent" }, { approvalMode: "allow-all" as const }]) {
      const other = { ...first, acpAgent: { ...first.acpAgent!, ...overrides } };
      expect(resolveImportedChatAgent(codex, [other], true)?.created).toBe(true);
    }
  });

  it("keeps rollout/policy gating and regular chats unchanged", () => {
    expect(resolveImportedChatAgent(codex, [cloud], false)).toBeUndefined();
    expect(resolveImportedChatAgent({}, [cloud], true)).toBeUndefined();
    expect(resolveImportedChatAgent({ agentId: cloud.id }, [cloud], false)?.agent).toBe(cloud);
  });

  it("does not invent a model when the transcript omits it", () => {
    const conversation = { importedFrom: { source: "claude-code" as const, sourceId: "old", importedAt: 1 } };
    expect(resolveImportedChatAgent(conversation, [], true)?.agent.acpAgent)
      .toMatchObject({ id: "claude-acp", config: {} });
  });

  it("uses the last recorded Codex turn settings, ignoring unportable configuration", () => {
    const conversation = parseCodexTranscript(jsonl(
      { type: "turn_context", payload: { model: "gpt-5", effort: "low" } },
      { type: "response_item", payload: { type: "message", role: "user", content: [{ type: "input_text", text: "Hello" }] } },
      { type: "turn_context", payload: { model: "gpt-5.4", effort: "high", cwd: "/private/project", approval_policy: "never" } },
    ), { sourceId: "demo", fallbackTimestamp: 1 })!;
    expect(conversation.importedFrom?.config).toEqual({ model: "gpt-5.4", reasoningEffort: "high" });
    expect(resolveImportedChatAgent(conversation, [cloud], true)?.agent.acpAgent?.config)
      .toEqual({ model: "gpt-5.4", reasoning_effort: "high" });
  });

  it("reads Codex collaboration settings when direct settings are absent", () => {
    const conversation = parseCodexTranscript(jsonl(
      { type: "turn_context", payload: { collaboration_mode: { settings: { model: "gpt-5.4", reasoning_effort: "medium" } } } },
      { type: "response_item", payload: { type: "message", role: "user", content: [{ type: "input_text", text: "Hello" }] } },
    ), { sourceId: "demo", fallbackTimestamp: 1 })!;
    expect(conversation.importedFrom?.config).toEqual({ model: "gpt-5.4", reasoningEffort: "medium" });
  });

  it("imports Claude's actual model and mode, excluding sidechain and synthetic models", () => {
    const conversation = parseClaudeCodeTranscript(jsonl(
      { type: "user", permissionMode: "plan", message: { content: "Hello" } },
      { type: "assistant", message: { model: "claude-sonnet-4-6", content: [{ type: "text", text: "Hello" }] } },
      { type: "assistant", isSidechain: true, message: { model: "claude-haiku-4-5", content: "side task" } },
      { type: "assistant", message: { model: "<synthetic>", content: [{ type: "text", text: "Interrupted" }] } },
    ), { sourceId: "demo", fallbackTimestamp: 1 })!;
    const agent = resolveImportedChatAgent(conversation, [cloud], true)!.agent;
    expect(agent.acpAgent).toMatchObject({ id: "claude-acp", modeId: "plan", config: { model: "claude-sonnet-4-6" } });
  });
});
