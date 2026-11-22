// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";

// 每次工具调用只保留本地请求上下文：request_id 用于同一调用内的日志关联，
// 并通过 `_meta["screenpipe/request_id"]` 返回给调用方。它不会上报到任何地方。
type RequestContext = { request_id: string };

const context = new AsyncLocalStorage<RequestContext>();

export const currentMcpRequestId = () => context.getStore()?.request_id;

/** 在独立的请求上下文中执行一次工具调用，结果附加只读的关联 ID。 */
export function withMcpRequestContext<T extends object>(
  run: () => Promise<T>,
): Promise<T & { _meta: Record<string, unknown> }> {
  const state: RequestContext = { request_id: randomUUID() };
  return context.run(state, async () => {
    const result = await run();
    const meta = "_meta" in result
      ? (result as { _meta?: Record<string, unknown> })._meta
      : undefined;
    return { ...result, _meta: { ...meta, "screenpipe/request_id": state.request_id } };
  });
}
