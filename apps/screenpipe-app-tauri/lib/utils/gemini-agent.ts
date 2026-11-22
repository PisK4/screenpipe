// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import type { AIAgent } from "./tauri";

export const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/openai";
export type AIProviderChoice = AIAgent["provider"] | "gemini";

/** Gemini uses the existing OpenAI-compatible transport in chat and pipes. */
export function isGeminiAgent(agent?: Pick<Partial<AIAgent>, "provider" | "url">): boolean {
  if (agent?.provider !== "custom" || !agent.url) return false;
  try {
    const url = new URL(agent.url);
    return url.origin === "https://generativelanguage.googleapis.com" &&
      url.pathname.replace(/\/+$/, "") === "/v1beta/openai";
  } catch {
    return false;
  }
}

/** Clear another service's key and model before changing the endpoint. */
export function geminiSelectionUpdate(
  choice: AIProviderChoice,
  agent?: Partial<AIAgent>,
): Partial<AIAgent> | null {
  const wasGemini = isGeminiAgent(agent);
  if (choice === "gemini") {
    return wasGemini ? null : { provider: "custom", url: GEMINI_API_URL, model: "", apiKey: "" };
  }
  if (choice === "custom" && wasGemini) {
    return { provider: "custom", url: "", model: "", apiKey: "" };
  }
  return null;
}
