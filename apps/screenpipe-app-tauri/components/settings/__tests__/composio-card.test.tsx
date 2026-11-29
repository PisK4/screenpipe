// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ localFetch: vi.fn(), openUrl: vi.fn(), notify: vi.fn(), fetch: vi.fn() }));
vi.mock("@/lib/api", () => ({ localFetch: mocks.localFetch }));
vi.mock("@/lib/connections-events", () => ({ notifyConnectionsUpdated: mocks.notify }));
vi.mock("@tauri-apps/plugin-opener", () => ({ openUrl: mocks.openUrl }));
vi.mock("@/lib/hooks/use-settings", () => ({ useSettings: () => ({ settings: { user: null } }) }));
import { ComposioCard } from "@/components/settings/composio-card";
const reply = (data: unknown, status = 200) => Response.json(data, { status });
beforeEach(() => {
  vi.resetAllMocks(); vi.stubGlobal("fetch", mocks.fetch);
  mocks.localFetch.mockImplementation(async (path: string, init?: RequestInit) => {
    if (path === "/mcp-servers") return reply({ data: [] });
    if (path === "/mcp-servers/test") return reply({ data: { tools: [] } });
    if (init?.method === "PUT") return reply({ data: { id: "composio-consumer" } });
    throw new Error("unexpected request");
  });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
describe("Composio consumer 配置卡", () => {
  it.each(["gmail", "zoom", "googledrive", "googledocs", "googlesheets"] as const)("%s 空产品账户有可完成的配置入口", async toolkit => {
    render(<ComposioCard toolkit={toolkit} initialConnected />);
    expect(await screen.findByLabelText("Composio consumer key")).toBeTruthy();
    expect(screen.queryByText(/Log in to your screenpipe account/i)).toBeNull();
    expect(screen.getByRole("button", { name: "Connect Composio" })).toBeTruthy();
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
  it("真实 helper 探测并保存，不把配置当成 Gmail 已授权", async () => {
    const changed = vi.fn();
    render(<ComposioCard toolkit="gmail" onChanged={changed} />);
    fireEvent.change(await screen.findByLabelText("Composio consumer key"), { target: { value: "ck_synthetic" } });
    fireEvent.click(screen.getByRole("button", { name: "Connect Composio" }));
    await screen.findByText("Composio MCP configured");
    expect(mocks.localFetch.mock.calls.find(([, init]) => init?.method === "PUT")?.[0]).toBe("/mcp-servers/composio-consumer");
    expect(screen.queryByText(/Gmail connected/)).toBeNull();
    expect((screen.getByLabelText("Composio consumer key") as HTMLInputElement).value).toBe("");
    expect(mocks.notify).toHaveBeenCalledOnce();
    expect(changed).not.toHaveBeenCalledWith(expect.objectContaining({ gmail: true }));
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
  it("探测失败不保存，不泄漏 key，不展示成功", async () => {
    mocks.localFetch.mockImplementation(async (path: string) => path === "/mcp-servers" ? reply({ data: [] }) : reply({ error: "ck_private" }, 401));
    render(<ComposioCard toolkit="gmail" />);
    fireEvent.change(await screen.findByLabelText("Composio consumer key"), { target: { value: "ck_synthetic" } });
    fireEvent.click(screen.getByRole("button", { name: "Connect Composio" }));
    expect((await screen.findByRole("alert")).textContent).not.toContain("ck_private");
    expect(screen.queryByText("Composio MCP configured")).toBeNull();
    expect(mocks.localFetch.mock.calls.some(([, init]) => init?.method === "PUT")).toBe(false);
  });
  it.each([
    ["ak_project", "invalid", "Enter your Composio consumer key (ck_…), not a developer project key."],
    ["ck_synthetic", "probe", "Could not verify the Composio connection. Check your consumer key and try again."],
    ["ck_synthetic", "save", "Could not save the Composio connection. Try again."],
  ])("区分密钥、探测和保存失败：%s / %s", async (key, failure, message) => {
    mocks.localFetch.mockImplementation(async (path: string, init?: RequestInit) => {
      if (path === "/mcp-servers") return reply({ data: [] });
      if (path === "/mcp-servers/test") return failure === "probe" ? reply({ error: "private backend details" }, 401) : reply({ data: { tools: [] } });
      if (init?.method === "PUT") return reply({ error: "private backend details" }, 500);
      throw new Error("unexpected request");
    });
    render(<ComposioCard toolkit="gmail" />);
    fireEvent.change(await screen.findByLabelText("Composio consumer key"), { target: { value: key } });
    fireEvent.click(screen.getByRole("button", { name: "Connect Composio" }));
    expect((await screen.findByRole("alert")).textContent).toBe(message);
    expect(screen.queryByText("Composio MCP configured")).toBeNull();
    if (failure === "invalid") expect(mocks.localFetch.mock.calls.every(([, init]) => !init)).toBe(true);
  });
  it("重新打开只恢复本地配置，不声称每个应用已连接", async () => {
    mocks.localFetch.mockResolvedValue(reply({ data: [{ id: "own", url: "https://connect.composio.dev/mcp", enabled: true }] }));
    render(<ComposioCard toolkit="zoom" />);
    await screen.findByText("Composio MCP configured");
    expect(screen.getByText(/App authorization is managed in Composio/)).toBeTruthy();
    expect(screen.queryByText(/Zoom connected/)).toBeNull();
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
});
