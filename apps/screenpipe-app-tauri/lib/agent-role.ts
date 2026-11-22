// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { isHostedScreenpipeProvider } from "@/lib/chat/provider-errors";
import type { AIAgent } from "@/lib/utils/tauri";
import { isUnconfiguredLocalAiAgent } from "@/lib/utils/validation";

/**
 * 智能体身份纯函数：显示名、头像引用、可执行状态与兜底展示。
 * 不读写存储、不调用 IPC；设置页、选择器、会话行共享同一套规则。
 */

export const AGENT_DISPLAY_NAME_MAX = 40;

/** 判定可执行性所需的最小字段，避免把整个 AIAgent 带进纯函数。 */
export type AgentConfigInput = Pick<
	AIAgent,
	"provider" | "url" | "model" | "apiKey" | "connectionId" | "acpAgent"
> & { id: string };

/** 只依赖身份字段，避免与 use-settings 形成运行时循环依赖。 */
export type AgentIdentity = {
	id: string;
	displayName?: string | null;
	avatar?: string | null;
	specialty?: string | null;
};

const UUID_V4 =
	/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const BUILTIN_AVATAR = /^builtin:r([1-5])c([1-7])$/;

/** 旧 ID 的可读化展示；展示层永不直接暴露原始 ID。 */
export function readableAgentName(id: string): string {
	const trimmed = (id ?? "").trim();
	if (!trimmed) return "Agent";
	if (trimmed === "screenpipe-cloud") return "Default Agent";
	if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
		return `Agent ${trimmed.slice(0, 8)}...`;
	}
	return trimmed;
}

/** 展示名回退：空值或仅空白回退到可读 ID。 */
export function agentDisplayName(agent: Pick<AgentIdentity, "id" | "displayName">): string {
	const name = agent.displayName?.trim();
	return name || readableAgentName(agent.id);
}

export type AgentDisplayNameError = "too_long" | "duplicate";

/**
 * 校验显示名。空值合法——保存时按 `normalizeAgentDisplayName` 回退，
 * 因此不会出现空标题。比较忽略大小写与首尾空白。
 */
export function validateAgentDisplayName(
	name: string,
	agents: Pick<AgentIdentity, "id" | "displayName">[],
	currentAgentId?: string,
): { isValid: boolean; error?: AgentDisplayNameError } {
	const trimmed = (name ?? "").trim();
	if (!trimmed) return { isValid: true };
	if (Array.from(trimmed).length > AGENT_DISPLAY_NAME_MAX) {
		return { isValid: false, error: "too_long" };
	}
	const key = trimmed.toLowerCase();
	const duplicate = agents.some(
		(agent) =>
			agent.id !== currentAgentId &&
			agentDisplayName(agent).trim().toLowerCase() === key,
	);
	if (duplicate) return { isValid: false, error: "duplicate" };
	return { isValid: true };
}

/** 保存时写入的显示名：空值回退到可读 ID，避免持久化空标题。 */
export function normalizeAgentDisplayName(name: string | null | undefined, id: string): string {
	return (name ?? "").trim() || readableAgentName(id);
}

export function isBuiltinAvatarId(value: unknown): value is string {
	return typeof value === "string" && BUILTIN_AVATAR.test(value);
}

export function isLocalAvatarId(value: unknown): value is string {
	if (typeof value !== "string" || !value.startsWith("local:")) return false;
	return UUID_V4.test(value.slice("local:".length));
}

/** 非法或缺失的引用返回 null；展示层只做降级，不重写配置。 */
export function validAgentAvatarId(value: unknown): string | null {
	if (isBuiltinAvatarId(value) || isLocalAvatarId(value)) return value;
	return null;
}

/** 头像不可用时的首字占位；空名回退到可读名。 */
export function agentInitial(agent: Pick<AgentIdentity, "id" | "displayName">): string {
	const name = agentDisplayName(agent);
	return Array.from(name)[0]?.toUpperCase() ?? "?";
}

/** 内置头像的静态资源路径；非法 ID 返回 null。 */
export function builtinAvatarSrc(value: unknown): string | null {
	if (!isBuiltinAvatarId(value)) return null;
	const match = BUILTIN_AVATAR.exec(value);
	return `/images/agent-avatars/avatar-r${match![1]}c${match![2]}.png`;
}

/** `builtin:rNcM` -> `{row, column}`；非法返回 null。 */
export function builtinAvatarPosition(value: unknown): { row: number; column: number } | null {
	if (!isBuiltinAvatarId(value)) return null;
	const match = BUILTIN_AVATAR.exec(value)!;
	return { row: Number(match[1]), column: Number(match[2]) };
}

/** 智能体是否可执行：解析到连接与模型，或 ACP 合同完整。 */
export function isAgentConfigured(agent: AgentConfigInput): boolean {
	if (isHostedScreenpipeProvider(agent.provider)) return false;
	if (agent.provider === "acp") {
		return Boolean(
			agent.acpAgent?.id &&
				(agent.acpAgent.id !== "custom" || agent.acpAgent.command?.trim()),
		);
	}
	return Boolean(
		agent.provider &&
			agent.model?.trim() &&
			(agent.url?.trim() || agent.provider === "openai-chatgpt"),
	);
}

/**
 * 选择器状态点：可执行无点；`local-ai` 空种子是「未配置」，
 * 其余不可执行项是「待修复」。两者都保留在列表里，不静默替换。
 */
export type AgentAvailability = "ready" | "unconfigured" | "repair";

export function agentAvailability(agent: AgentConfigInput): AgentAvailability {
	if (isUnconfiguredLocalAiAgent(agent)) return "unconfigured";
	return isAgentConfigured(agent) ? "ready" : "repair";
}
