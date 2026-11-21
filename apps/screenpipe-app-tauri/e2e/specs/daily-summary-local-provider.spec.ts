// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { PiConversationHarness } from "../helpers/pi-conversation-harness.js";
import { readDesktopGatewaySink } from "../helpers/desktop-local-ai.js";
import { openHomeWindow, reloadAndWaitForHome, t, waitForAppReady } from "../helpers/test-utils.js";

const NO_KEY = "screenpipe-local-no-key";
const BYOK_KEY = "synthetic-lifecycle-byok-key";
const RAW_MARKER = "DAILY_SUMMARY_PRIVATE_PROVIDER_BODY";
const trigger = '[data-testid="timeline-daily-summary-trigger"]';
const consent = '[role="alertdialog"]';
const panel = '[data-testid="timeline-daily-summary-panel"]';

const enabled = process.env.SCREENPIPE_E2E_DESKTOP_LOCAL_AI === "true";
(enabled ? describe : describe.skip)("Daily summary with local AI providers", function () {
  this.timeout(180_000);
  const fixture = new PiConversationHarness("daily-summary-local-provider");

  before(async () => {
    await waitForAppReady();
    await openHomeWindow();
    await fixture.assertRunOwnedPaths();
    await readDesktopGatewaySink();
    await fixture.initialize();
  });

  after(async () => fixture.dispose());

  for (const { model, apiKey } of [
    { model: "summary-local-no-key", apiKey: null },
    { model: "summary-local-byok", apiKey: BYOK_KEY },
  ]) {
    it(`uses ${model} only after confirmation`, async () => {
      const endpoint = fixture.modelBaseUrl();
      const id = "summary-local";
      const connectionId = "summary-local-connection";
      const reply = `Verified summary from ${model}.`;
      fixture.setTextResponse(reply);
      fixture.setGatewayErrorResponse(null);
      await fixture.updateSettings({ enhancedAI: false });
      await fixture.seedPresetScenario({
        activePresetId: id,
        presets: [{
          id, connectionId, model, provider: "custom", defaultPreset: true,
          url: "", apiKey: null, maxTokens: 2048, maxContextChars: 200_000, prompt: "",
        }],
        connections: [{
          id: connectionId, name: "Summary fixture", protocol: "openai-completions",
          endpoint, apiKey, createdAt: null,
          models: [{ id: model, enabled: true, source: "manual" }],
        }],
      });
      await browser.execute(() => {
        for (const key of Object.keys(localStorage)) {
          if (key.startsWith("screenpipe:timeline-daily-summary:pi-v2:")) localStorage.removeItem(key);
        }
      });
      await reloadAndWaitForHome();
      await (await $('[data-testid="nav-timeline"]')).click();
      await $(trigger).waitForDisplayed({ timeout: t(20_000) });
      await fixture.clearCaptures();
      const before = await fixture.requestLedgerBaseline();
      const hostedBefore = await readDesktopGatewaySink();

      await $(trigger).click();
      await $(consent).waitForDisplayed({ timeout: t(10_000) });
      expect(await $(consent).getText()).toContain(model);
      expect(await $(consent).getText()).toContain(new URL(endpoint).origin);
      await $(consent).$('button=Cancel').click();
      await $(consent).waitForExist({ reverse: true, timeout: t(10_000) });
      await fixture.assertNoModelRequestsSince(before, "cancel summary confirmation");

      if (apiKey) {
        fixture.setGatewayErrorResponse({ error: `invalid api key ${RAW_MARKER}` }, 401);
      }
      await $(trigger).click();
      await $('button=Generate this summary').click();

      if (apiKey) {
        await browser.waitUntil(async () => (await $(panel).getText()).includes("The AI provider rejected the credentials"), { timeout: t(60_000) });
        expect(await $(panel).getText()).not.toContain(RAW_MARKER);
        const failure = await fixture.requestLedgerBaseline();
        expect(failure.requestCount).toBeGreaterThan(before.requestCount);
        fixture.setGatewayErrorResponse(null);
        await $('button=Try again').click();
        await $(consent).waitForDisplayed({ timeout: t(10_000) });
        await fixture.assertNoModelRequestsSince(failure, "summary retry without confirmation");
        await $('button=Generate this summary').click();
      }

      await browser.waitUntil(async () => (await $(panel).getText()).includes(reply), { timeout: t(60_000) });
      const requests = fixture.requestLedgerSnapshot().requests;
      expect(requests).toEqual(expect.arrayContaining([
        { source: "local-model", kind: "chat", path: "/v1/chat/completions", model, result: "responded" },
      ]));
      expect(requests.every((request) => request.kind === "chat" && request.model === model)).toBe(true);
      for (let i = 0; i < fixture.requestCount(); i++) {
        expect(fixture.requestAuthorization(i) === `Bearer ${apiKey ?? NO_KEY}`).toBe(true);
      }
      expect((await fixture.readSettings()).enhancedAI).toBe(false);
      expect((await readDesktopGatewaySink()).requests).toEqual(hostedBefore.requests);
      await $('button[aria-label="Close daily summary"]').click();
    });
  }
});
