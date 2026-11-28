// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ComposioCard } from "@/components/settings/composio-card";

const state = vi.hoisted(() => ({ fetch: vi.fn(), openUrl: vi.fn() }));
vi.mock("@/lib/hooks/use-settings", () => ({ useSettings: () => ({ settings: { user: null } }) }));
vi.mock("@/lib/local-edition", () => ({ LOCAL_EDITION: true }));
vi.mock("@/lib/api", () => ({ localFetch: vi.fn(async () => ({ ok: true })) }));
vi.mock("@/lib/connections-events", () => ({ notifyConnectionsUpdated: vi.fn() }));
vi.mock("@tauri-apps/plugin-opener", () => ({ openUrl: state.openUrl }));

// 真实卡片、空账户；不访问网络或打开浏览器。只证明旧门禁存在，不是未来功能验收。
describe("local edition 新装 Composio 不应依赖已退役产品账户", () => {
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
  for (const toolkit of ["gmail", "zoom", "googledrive", "googledocs", "googlesheets"] as const) {
    it(`${toolkit} 不应要求登录 Screenpipe 账户`, () => {
      vi.stubGlobal("fetch", state.fetch);
      render(React.createElement(ComposioCard, { toolkit, initialConnected: false }));
      expect(screen.queryByText(/Log in to your screenpipe account/i)).toBeNull();
    });
  }
});
