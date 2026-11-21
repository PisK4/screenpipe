// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
import { expect, it } from "vitest";
import { currentMcpRequestId, withMcpRequestContext } from "./call-observation";
const tick = () => new Promise(resolve => setImmediate(resolve));

it("isolates concurrent calls and exposes the correlation id in _meta", async () => {
  const results = await Promise.all([0, 2].map(async () =>
    withMcpRequestContext(async () => {
      const id = currentMcpRequestId();
      await tick();
      expect(currentMcpRequestId()).toBe(id);
      return { content: [{ type: "text", text: `answer-${id}` }] };
    }),
  ));
  const ids = results.map(result => result._meta["screenpipe/request_id"]);
  expect(ids).toHaveLength(2);
  expect(new Set(ids).size).toBe(2);
  expect(results[0].content[0].text).toContain(ids[0]);
  expect(currentMcpRequestId()).toBeUndefined();
});

it("keeps existing _meta fields and preserves returned and thrown values", async () => {
  const result = await withMcpRequestContext(async () => ({
    isError: true,
    content: [{ type: "text", text: "private" }],
    _meta: { existing: "kept" },
  }));
  expect(result.isError).toBe(true);
  expect(result.content[0].text).toBe("private");
  expect(result._meta.existing).toBe("kept");
  expect(typeof result._meta["screenpipe/request_id"]).toBe("string");

  const error = Object.assign(new Error("private"), { status: 503 });
  await expect(
    withMcpRequestContext(async () => {
      throw error;
    }),
  ).rejects.toBe(error);
  expect(currentMcpRequestId()).toBeUndefined();
});