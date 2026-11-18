// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ showWindow: vi.fn(async () => undefined) }));
vi.mock("@/lib/utils/tauri", () => ({ commands: { showWindow: mocks.showWindow } }));

import { openAiSettings } from "./open-ai-settings";
import { isSettingsSection } from "@/lib/settings-sections";

beforeEach(() => {
  mocks.showWindow.mockClear();
});

describe("openAiSettings", () => {
  it("navigates the Chat repair action to the real AI settings section", async () => {
    await openAiSettings();
    // "ai" 是真实设置 section，Home 会把它重定向到 /settings?section=ai。
    expect(isSettingsSection("ai")).toBe(true);
    expect(mocks.showWindow).toHaveBeenCalledWith({ Home: { page: "ai" } });
  });
});
