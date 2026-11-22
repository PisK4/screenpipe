// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import type { ChatConversation } from "@/lib/hooks/use-settings";
import type { AIAgent } from "@/lib/utils/tauri";
import { generateAgentName } from "@/lib/utils/agent-appearance";

export type ImportedAgentConversation = Pick<ChatConversation, "importedFrom" | "agentId"> & {
  messages?: ChatConversation["messages"];
};

/** Explicit choices win. Never mutate a shared agent to fit another chat. */
export function resolveImportedChatAgent(
  conversation: ImportedAgentConversation,
  agents: AIAgent[],
  allowAcpAgents: boolean,
  reservedIds: string[] = agents.map(agent => agent.id),
): { agent: AIAgent; created: boolean } | undefined {
  const saved = agents.find((agent) => agent.id === conversation.agentId);
  if (saved) return { agent: saved, created: false };
  const source = conversation.importedFrom;
  if (!source || !allowAcpAgents) return undefined;
  const agentId = source.source === "codex" ? "codex-acp" : "claude-acp";
  // Older Claude imports already kept message.model; use it without requiring
  // a reimport. Missing metadata stays unset so the adapter chooses its default.
  const model = source.config?.model ?? conversation.messages?.slice().reverse().find(
    (message) => message.role === "assistant" && message.model
      && message.model !== "<synthetic>"
      && (!message.importedFrom || message.importedFrom === source.source),
  )?.model;
  const config: Record<string, string> = {};
  if (model) config.model = model;
  if (source.config?.reasoningEffort) config.reasoning_effort = source.config.reasoningEffort;
  const modeId = source.config?.modeId;
  const match = agents.find((candidate) => {
    const agent = candidate.acpAgent;
    return candidate.provider === "acp" && agent?.id === agentId
      && !agent.useScreenpipeCloud && !agent.command && !agent.args?.length
      && !Object.keys(agent.env ?? {}).length
      && (agent.modeId ?? undefined) === modeId
      && agent.approvalMode !== "allow-all"
      && Object.keys(agent.config ?? {}).length === Object.keys(config).length
      && Object.entries(config).every(([key, value]) => agent.config?.[key] === value);
  });
  if (match) return { agent: match, created: false };
  return {
    created: true,
    agent: {
      id: generateAgentName({ provider: "acp", acpAgentId: agentId }, reservedIds),
      provider: "acp",
      model: agentId,
      url: "",
      apiKey: null,
      prompt: "",
      maxContextChars: 512000,
      defaultAgent: false,
      acpAgent: { id: agentId, config, ...(modeId ? { modeId } : {}), useScreenpipeCloud: false },
    },
  };
}
