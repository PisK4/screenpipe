// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
"use client";

import { useEffect, useRef } from "react";
import { listen } from "@tauri-apps/api/event";
import {
  AGENT_REASSIGNMENT_EVENT,
  readActiveAiAgentId,
  shouldAdoptAgentReassignment,
  type AgentReassignmentNotice,
} from "@/lib/active-agent";

/**
 * 局部 state 保存选择的面板（Meeting、Brain）消费删除成功通知。
 *
 * 只有当自身的当前选择确实属于 removed IDs，或自身尚未选择而保存的选择
 * 属于 removed IDs 时，才采用明确的替代项。其他窗口或与本面板无关的
 * 删除保持原选择，失败路径不会广播该事件。
 */
export function useAgentReassignment(
  currentAgentId: string | null,
  onAdopt: (replacementId: string) => void,
): void {
  const currentRef = useRef(currentAgentId);
  currentRef.current = currentAgentId;
  const onAdoptRef = useRef(onAdopt);
  onAdoptRef.current = onAdopt;

  useEffect(() => {
    let unlisten: (() => void) | null = null;
    try {
      listen<AgentReassignmentNotice>(AGENT_REASSIGNMENT_EVENT, (event) => {
        const notice = event.payload;
        if (!notice?.replacementId || !Array.isArray(notice.removedAgentIds)) {
          return;
        }
        const currentId = currentRef.current;
        const savedId = readActiveAiAgentId();
        if (
          !shouldAdoptAgentReassignment(
            currentId,
            savedId,
            notice.removedAgentIds,
          )
        ) {
          return;
        }
        onAdoptRef.current(notice.replacementId);
      })
        .then((fn) => {
          unlisten = fn;
        })
        .catch(() => {});
    } catch {
      // 浏览器 mock 或测试环境没有 Tauri 事件桥时保持当前选择。
    }
    return () => {
      unlisten?.();
    };
  }, []);
}
