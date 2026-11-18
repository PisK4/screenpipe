// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { openSettingsWindow } from "@/lib/utils/window";

/**
 * Chat 修复入口的目标：真实 AI 设置 section。
 *
 * Home 会把 settings section 重定向到 /settings?section=ai；传 null 只会
 * 停在 /home，用户无法按提示修复连接。
 */
export function openAiSettings(): Promise<void> {
  return openSettingsWindow("ai");
}
