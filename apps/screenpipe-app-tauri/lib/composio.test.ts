// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ localFetch: vi.fn() }));
vi.mock("@/lib/api", () => ({ localFetch: mocks.localFetch }));
import { connectComposioConsumer, fetchComposioServer, isComposioConsumerServer } from "./composio";
const reply = (data: unknown, status = 200) => Response.json(data, { status });
const stored = { id: "own-composio", url: "https://connect.composio.dev/mcp", enabled: true };
beforeEach(() => { vi.resetAllMocks(); });
describe("Composio consumer MCP 不依赖产品账户", () => {
  it("只读取本地配置，拒绝旧 relay 和伪造域名", async () => {
    mocks.localFetch.mockResolvedValue(reply({ data: [
      { id: "legacy", url: "https://screenpipe.com/api/composio/mcp", enabled: true }, stored,
    ] }));
    expect(await fetchComposioServer()).toEqual(stored);
    expect(mocks.localFetch).toHaveBeenCalledWith("/mcp-servers");
    expect(isComposioConsumerServer({ url: "https://connect.composio.dev.evil/mcp" })).toBe(false);
    expect(isComposioConsumerServer({ ...stored, enabled: false })).toBe(false);
  });
  it("先验证再用实际 server id 保存 consumer header", async () => {
    mocks.localFetch.mockResolvedValueOnce(reply({ data: [stored] }))
      .mockResolvedValueOnce(reply({ data: { tools: [{ name: "COMPOSIO_SEARCH_TOOLS" }] } }))
      .mockResolvedValueOnce(reply({ data: stored }));
    expect(await connectComposioConsumer(" ck_synthetic ")).toBe(stored.id);
    expect(mocks.localFetch.mock.calls.map(([url]) => url)).toEqual(["/mcp-servers", "/mcp-servers/test", "/mcp-servers/own-composio"]);
    const probe = JSON.parse(mocks.localFetch.mock.calls[1][1].body);
    expect(probe).toEqual({ url: stored.url, headers: [{ name: "x-consumer-api-key", value: "ck_synthetic" }] });
    expect(JSON.parse(mocks.localFetch.mock.calls[2][1].body)).toMatchObject({ ...probe, name: "Composio", enabled: true });
  });
  it("保留旧 relay id 和 secret，不自动覆盖或删除", async () => {
    mocks.localFetch.mockResolvedValueOnce(reply({ data: [{ id: "composio", url: "https://screenpipe.com/api/composio/mcp" }] }))
      .mockResolvedValueOnce(reply({ data: { tools: [] } })).mockResolvedValueOnce(reply({ data: { id: "composio-consumer" } }));
    expect(await connectComposioConsumer("ck_synthetic")).toBe("composio-consumer");
    expect(mocks.localFetch.mock.calls[2][0]).toBe("/mcp-servers/composio-consumer");
    expect(mocks.localFetch.mock.calls.some(([, init]) => init?.method === "DELETE")).toBe(false);
  });
  it.each(["", "   ", "ak_project", "old-product-token"])("错误凭据零请求: %s", async key => {
    await expect(connectComposioConsumer(key)).rejects.toThrow(/consumer/i);
    expect(mocks.localFetch).not.toHaveBeenCalled();
  });
  it.each([401, 500])("探测 %i 不保存，也不泄漏响应中的凭据", async status => {
    mocks.localFetch.mockResolvedValueOnce(reply({ data: [] })).mockResolvedValueOnce(reply({ error: "ck_private" }, status));
    await expect(connectComposioConsumer("ck_synthetic")).rejects.toThrow("Could not verify");
    expect(mocks.localFetch).toHaveBeenCalledTimes(2);
  });
  it("拒绝损坏的配置/探测响应，而非覆盖未知配置", async () => {
    mocks.localFetch.mockResolvedValueOnce(reply({ error: "bad list" }));
    await expect(connectComposioConsumer("ck_synthetic")).rejects.toThrow();
    expect(mocks.localFetch).toHaveBeenCalledTimes(1);
    mocks.localFetch.mockResolvedValueOnce(reply({ data: [] })).mockResolvedValueOnce(reply({ data: {} }));
    await expect(connectComposioConsumer("ck_synthetic")).rejects.toThrow("Could not verify");
    expect(mocks.localFetch).toHaveBeenCalledTimes(3);
  });
  it("保存失败明确拒绝，原始错误中秘密不外露", async () => {
    mocks.localFetch.mockResolvedValueOnce(reply({ data: [] })).mockResolvedValueOnce(reply({ data: { tools: [] } }))
      .mockRejectedValueOnce(new Error("ck_private"));
    await expect(connectComposioConsumer("ck_synthetic")).rejects.toThrow("Could not save");
  });
});
