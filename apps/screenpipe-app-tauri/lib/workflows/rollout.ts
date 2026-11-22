// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
import { localFetch } from "@/lib/api";

/**
 * Workflows 在本地版恒开：PostHog 远控 flag 随遥测一并删除（2026-11-19 用户决定）。
 *
 * 何时删除：刻意保留的单一事实源，只有重新引入远控/灰度开关时才改写或删除，
 * 不要内联进调用方。注意 syncWorkflowsRollout 是活代码（本地 /workflows/rollout
 * 接口仍被 scheduled-discovery 调用），不要连带删。
 */
export function useWorkflowsRolloutEnabled(): boolean {
  return true;
}

/** The engine starts closed; await this before dispatching a user-requested run. */
export async function syncWorkflowsRollout(enabled: boolean, signal?: AbortSignal): Promise<void> {
  const response = await localFetch("/workflows/rollout", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ enabled }), signal,
  });
  if (!response.ok) throw new Error("Could not confirm Workflows access. Try again.");
}
