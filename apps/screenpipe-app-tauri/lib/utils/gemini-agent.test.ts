// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { describe, expect, it, vi } from "vitest";
import { GEMINI_API_URL, geminiSelectionUpdate, isGeminiAgent } from "./gemini-agent";
import { testAiAgentConnection } from "./ai-agent-connection";
import { validateAiAgentConnectionFields } from "./validation";
import { pickPipeAgent } from "./pick-pipe-agent";

// 单元测试没有 Tauri IPC；固定托管网关地址，普通 Gemini 端点不应命中。
vi.mock("@/lib/ai-gateway-url", () => ({
  getAiGatewayBaseUrl: vi.fn(async () => "https://api.screenpipe.com/v1"),
}));

describe("Gemini agents", () => {
  it("recognizes saved Gemini agents, including trailing slashes", () => {
    expect(isGeminiAgent({ provider: "custom", url: `${GEMINI_API_URL}/` })).toBe(true);
    for (const url of ["", "not a URL", "https://generativelanguage.googleapis.com.evil.test/v1beta/openai", "http://generativelanguage.googleapis.com/v1beta/openai", "https://other.example/v1", `${GEMINI_API_URL}/other`]) {
      expect(isGeminiAgent({ provider: "custom", url })).toBe(false);
    }
    expect(isGeminiAgent({ provider: "openai", url: GEMINI_API_URL })).toBe(false);
  });

  it("clears the previous model and key when entering or leaving Gemini", () => {
    const update = geminiSelectionUpdate("gemini", { provider: "custom", url: "https://other.example/v1", apiKey: "other-key", model: "other-model" });
    expect(update).toEqual({ provider: "custom", url: GEMINI_API_URL, apiKey: "", model: "" });
    expect(geminiSelectionUpdate("custom", update!)).toEqual({ provider: "custom", url: "", apiKey: "", model: "" });
    expect(geminiSelectionUpdate("gemini", update!)).toBeNull();
    expect(validateAiAgentConnectionFields(update!).apiKey).toBeTruthy();
    expect(validateAiAgentConnectionFields(update!).model).toBeTruthy();
  });

  it("uses the saved Gemini endpoint and key for connection tests and remains a pipe agent", async () => {
    const agent = { ...geminiSelectionUpdate("gemini"), id: "pipes", provider: "custom" as const, url: GEMINI_API_URL, model: "gemini-test-model", apiKey: "test-google-key", defaultAgent: true };
    const request = vi.fn(async (_input: string, _init?: RequestInit) => new Response(JSON.stringify({ choices: [{ message: { content: "hi" } }] }), { status: 200 }));
    await expect(testAiAgentConnection(agent, { fetch: request })).resolves.toMatchObject({ reply: "hi" });
    expect(request).toHaveBeenCalledWith(`${GEMINI_API_URL}/chat/completions`, expect.objectContaining({ headers: expect.objectContaining({ Authorization: "Bearer test-google-key" }) }));
    expect(JSON.parse(request.mock.calls[0][1]!.body as string)).toMatchObject({ model: "gemini-test-model", stream: false });
    expect(pickPipeAgent([agent])).toEqual(agent);
  });
});
