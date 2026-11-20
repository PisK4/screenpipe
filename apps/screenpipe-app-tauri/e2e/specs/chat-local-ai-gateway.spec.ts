// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { readDesktopGatewaySink } from "../helpers/desktop-local-ai.js";
import { PiConversationHarness } from "../helpers/pi-conversation-harness.js";
import { invokeOrThrow } from "../helpers/tauri.js";
import { openHomeWindow, reloadAndWaitForHome, t, waitForAppReady } from "../helpers/test-utils.js";

const enabled = process.env.SCREENPIPE_E2E_DESKTOP_LOCAL_AI === "true";
const MODEL = "desktop-chat-byok";
const API_KEY = "synthetic-lifecycle-byok-key";
const REPLY = "Confirmed by the local desktop fixture.";

(enabled ? describe : describe.skip)("Desktop local AI gateway", function () {
  this.timeout(180_000);
  const fixture = new PiConversationHarness("82828282-c057-4c0d-8c0d-828282828282");
  let baseline: Awaited<ReturnType<typeof readDesktopGatewaySink>>;

  before(async () => {
    baseline = await readDesktopGatewaySink();
    await waitForAppReady();
    await openHomeWindow();
    await fixture.assertRunOwnedPaths();
    expect(await invokeOrThrow<string>("get_screenpipe_ai_gateway_url")).toBe(process.env.SCREENPIPE_E2E_AI_GATEWAY_URL);
    await fixture.initialize();
    fixture.setTextResponse(REPLY);
    await fixture.configureAppPreset({ model: MODEL, apiKey: API_KEY });
    await reloadAndWaitForHome();
    await $("form textarea").waitForDisplayed({ timeout: t(15_000) });
  });

  after(async () => fixture.dispose());

  it("rejects public IPC with a legacy Cloud preset before model or project setup", async () => {
    const local = await fixture.requestLedgerBaseline();
    const settings = await fixture.readSettings();
    const rejection = await fixture.expectHostedGatewayRejection("synthetic-legacy-product-token");
    expect(rejection).toContain("Screenpipe Cloud");
    expect(rejection).toContain("Configure an AI connection in Settings");
    expect((await fixture.readSettings()).aiPresets).toEqual(settings.aiPresets);
    expect((await fixture.readSettings()).aiConnections).toEqual(settings.aiConnections);
    await fixture.assertNoModelRequestsSince(local, "legacy hosted rejection");
    expect((await readDesktopGatewaySink()).requests.slice(baseline.requests.length)).toHaveLength(0);
  });

  it("dispatches real Chat through the bound synthetic BYOK connection", async () => {
    const composer = await $("form textarea");
    await composer.setValue("Reply using the selected local provider.");
    expect(await browser.execute(() => {
      const form = document.querySelector("form textarea")?.closest("form");
      if (!form) return false;
      form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      return true;
    })).toBe(true);
    const reply = $('[data-testid="chat-message-assistant"]');
    await browser.waitUntil(async () => (await reply.isExisting()) && (await reply.getText()).includes(REPLY), { timeout: t(60_000) });
    expect(fixture.requestLedgerSnapshot().requests).toEqual(expect.arrayContaining([
      { source: "local-model", kind: "chat", path: "/v1/chat/completions", model: MODEL, result: "responded" },
    ]));
    expect(fixture.requestAuthorization(0) === `Bearer ${API_KEY}`).toBe(true);
    expect((await readDesktopGatewaySink()).requests.slice(baseline.requests.length)).toHaveLength(0);
  });
});
