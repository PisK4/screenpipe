// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { describe, expect, it } from "vitest";
import {
	AGENT_DISPLAY_NAME_MAX,
	agentAvailability,
	agentDisplayName,
	agentInitial,
	isAgentConfigured,
	builtinAvatarPosition,
	builtinAvatarSrc,
	isBuiltinAvatarId,
	isLocalAvatarId,
	normalizeAgentDisplayName,
	readableAgentName,
	validAgentAvatarId,
	validateAgentDisplayName,
} from "../agent-role";

describe("agent display name", () => {
	it("回退到可读 ID，而不是空标题", () => {
		expect(agentDisplayName({ id: "local-ai", displayName: "" })).toBe("local-ai");
		expect(agentDisplayName({ id: "local-ai", displayName: "   " })).toBe("local-ai");
		expect(readableAgentName("")).toBe("Agent");
		expect(readableAgentName("screenpipe-cloud")).toBe("Default Agent");
		expect(readableAgentName("5f0c2d1e-1111-4222-8333-444455556666")).toBe(
			"Agent 5f0c2d1e...",
		);
	});

	it("接受中文与 emoji", () => {
		expect(validateAgentDisplayName("小码酱", [{ id: "a" }]).isValid).toBe(true);
		expect(validateAgentDisplayName("Bob 🙂", [{ id: "a" }]).isValid).toBe(true);
	});

	it("空值合法并在保存时回退", () => {
		expect(validateAgentDisplayName("  ", [{ id: "local-ai" }]).isValid).toBe(true);
		expect(normalizeAgentDisplayName("  ", "local-ai")).toBe("local-ai");
		expect(normalizeAgentDisplayName(" 小博 ", "local-ai")).toBe("小博");
	});

	it("超长拒绝", () => {
		const name = "a".repeat(AGENT_DISPLAY_NAME_MAX + 1);
		expect(validateAgentDisplayName(name, [{ id: "a" }])).toEqual({
			isValid: false,
			error: "too_long",
		});
	});

	it("重名忽略大小写与首尾空白，并排除自身", () => {
		const agents = [
			{ id: "a", displayName: "Bob" },
			{ id: "b", displayName: "小博" },
		];
		expect(validateAgentDisplayName(" bob ", agents, "b")).toEqual({
			isValid: false,
			error: "duplicate",
		});
		expect(validateAgentDisplayName("Bob", agents, "a").isValid).toBe(true);
		expect(validateAgentDisplayName("BOB", agents, undefined).error).toBe("duplicate");
	});

	it("首字占位使用显示名", () => {
		expect(agentInitial({ id: "a", displayName: "小博" })).toBe("小");
		expect(agentInitial({ id: "local-ai" })).toBe("L");
	});
});

describe("agent availability", () => {
	it("可执行、未配置与待修复三态", () => {
		expect(
			agentAvailability({
				id: "a",
				provider: "custom",
				url: "http://127.0.0.1:11434/v1",
				model: "qwen3",
			}),
		).toBe("ready");
		expect(
			agentAvailability({
				id: "local-ai",
				provider: "custom",
				url: "",
				model: "",
				apiKey: null,
				connectionId: null,
			}),
		).toBe("unconfigured");
		expect(
			agentAvailability({ id: "cloud", provider: "screenpipe-cloud", model: "x" }),
		).toBe("repair");
		expect(
			agentAvailability({ id: "a", provider: "custom", url: "http://x/v1", model: "" }),
		).toBe("repair");
	});

	it("ACP 需要完整合同，custom 需要命令", () => {
		expect(
			isAgentConfigured({ id: "a", provider: "acp", acpAgent: { id: "codex-acp" } }),
		).toBe(true);
		expect(
			isAgentConfigured({ id: "a", provider: "acp", acpAgent: { id: "custom", command: "" } }),
		).toBe(false);
		expect(
			isAgentConfigured({ id: "a", provider: "acp", acpAgent: { id: "custom", command: "pi" } }),
		).toBe(true);
	});
});

describe("avatar references", () => {
	it("内置 ID 行列范围", () => {
		expect(isBuiltinAvatarId("builtin:r1c1")).toBe(true);
		expect(isBuiltinAvatarId("builtin:r5c7")).toBe(true);
		expect(isBuiltinAvatarId("builtin:r0c1")).toBe(false);
		expect(isBuiltinAvatarId("builtin:r6c1")).toBe(false);
		expect(isBuiltinAvatarId("builtin:r1c8")).toBe(false);
		expect(builtinAvatarSrc("builtin:r2c3")).toBe(
			"/images/agent-avatars/avatar-r2c3.png",
		);
		expect(builtinAvatarPosition("builtin:r5c7")).toEqual({ row: 5, column: 7 });
		expect(builtinAvatarSrc("builtin:r9c9")).toBeNull();
	});

	it("本机 ID 只接受 uuid v4", () => {
		expect(isLocalAvatarId("local:5f0c2d1e-1111-4222-8333-444455556666")).toBe(true);
		expect(isLocalAvatarId("local:5f0c2d1e-1111-1222-8333-444455556666")).toBe(false);
		expect(isLocalAvatarId("local:../etc/passwd")).toBe(false);
		expect(isLocalAvatarId("local:")).toBe(false);
	});

	it("非法引用回退为 null，不抛错", () => {
		expect(validAgentAvatarId("builtin:r1c1")).toBe("builtin:r1c1");
		expect(validAgentAvatarId("local:5f0c2d1e-1111-4222-8333-444455556666")).toBe(
			"local:5f0c2d1e-1111-4222-8333-444455556666",
		);
		expect(validAgentAvatarId("https://example.com/a.png")).toBeNull();
		expect(validAgentAvatarId(null)).toBeNull();
		expect(validAgentAvatarId(42)).toBeNull();
	});
});
