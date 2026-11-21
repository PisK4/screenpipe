// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { describe, expect, it } from "vitest";
import { createDefaultSettingsObject } from "@/lib/hooks/use-settings";

describe("input capture defaults", () => {
  it("disables clipboard and keyboard capture for new installs", () => {
    const settings = createDefaultSettingsObject();
    expect(settings.disableClipboardCapture).toBe(true);
    expect(settings.disableKeyboardCapture).toBe(true);
  });
});
