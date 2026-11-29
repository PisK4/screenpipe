// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchAvailablePipeConnections } from "./pipe-connections";
const reply = (data: unknown) => Response.json(data);
describe("Pipe 连接来自本地 MCP，不再依赖产品账户", () => {
  const fetchMock = vi.fn();
  let native: any[];
  let servers: any[];
  beforeEach(() => {
    native = [{ id: "slack", name: "Slack", connected: false }];
    servers = [{ id: "own-composio", name: "Composio", enabled: true, url: "https://connect.composio.dev/mcp" }];
    fetchMock.mockReset().mockImplementation(async (input: string) => {
      if (input.endsWith("/connections")) return reply({ data: native });
      if (input.endsWith("/mcp-servers")) return reply({ data: servers });
      return reply({ data: [] });
    });
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());
  it("提供实际 mcp: 权限键，不把所有应用假称为已连接", async () => {
    const connections = await fetchAvailablePipeConnections("http://localhost:3030");
    expect(connections).toContainEqual(expect.objectContaining({ id: "mcp:own-composio", connected: true, kind: "mcp" }));
    expect(connections.find(item => item.id === "gmail")).toBeUndefined();
    expect(fetchMock.mock.calls.every(([url]) => String(url).startsWith("http://localhost:3030/"))).toBe(true);
  });
  it("状态未知时不继承旧 relay 的 Gmail connected 缓存", async () => {
    const connections = await fetchAvailablePipeConnections("http://localhost:3030", [{ id: "gmail", name: "Gmail", icon: "gmail", connected: true }]);
    expect(connections.find(item => item.id === "gmail")).toBeUndefined();
  });
  it("保留原生 Docs 权威，并提供其他通用 MCP", async () => {
    native.push({ id: "google-docs", name: "Docs", connected: true });
    servers.push({ id: "other", name: "Other", enabled: false });
    const connections = await fetchAvailablePipeConnections("http://localhost:3030");
    expect(connections.filter(item => item.id === "google-docs")).toEqual([expect.objectContaining({ connected: true, kind: "connection" })]);
    expect(connections).toContainEqual(expect.objectContaining({ id: "mcp:other", connected: false }));
  });
});
