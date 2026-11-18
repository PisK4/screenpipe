// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
"use client";

import { isHostedScreenpipeProvider } from "@/lib/chat/provider-errors";
import type { AIPreset } from "@/lib/utils/tauri";

/**
 * “Switch to default” 的落点：只接受用户可执行的连接。
 *
 * 排除 ACP（可能再次要求登录）、旧 Screenpipe Cloud（已不可执行）和没有
 * 模型/URL 的未配置项。没有候选时返回 null，调用方必须保留待发送文本并
 * 引导用户去设置，不能把消息重发到原 ACP 或其他未选择的连接。
 */
export function resolveAcpSwitchTarget(
  presets: readonly AIPreset[],
): AIPreset | null {
  const usable = (preset: AIPreset) =>
    preset.provider !== "acp" &&
    !isHostedScreenpipeProvider(preset.provider) &&
    Boolean(preset.model && preset.model.trim() !== "");
  return (
    presets.find((preset) => preset.defaultPreset && usable(preset)) ??
    presets.find(usable) ??
    null
  );
}

export type AcpSwitchPlan = {
  preset: AIPreset | null;
  /** 有可用落点且存在待发送内容时才重发；否则为 null，内容留在输入框。 */
  resendText: string | null;
  /** 无可用落点时保留待发送文本，引导用户显式配置连接。 */
  keepPendingText: boolean;
  /** 已去除首尾空白的待发送内容。 */
  pendingText: string;
};

export function planAcpSwitch(
  presets: readonly AIPreset[],
  pendingText: string | null | undefined,
): AcpSwitchPlan {
  const preset = resolveAcpSwitchTarget(presets);
  const pending = pendingText?.trim() ?? "";
  return {
    preset,
    resendText: preset && pending ? pending : null,
    keepPendingText: !preset && Boolean(pending),
    pendingText: pending,
  };
}

type ApplyAcpSwitchDeps = {
  selectPreset: (preset: AIPreset) => void;
  resend: (text: string) => void;
  keepPendingText: (text: string) => void;
  notifyNoConnection: () => void;
};

/**
 * 执行“Switch to default”。调用方只传真实的发送/选择动作，测试可直接
 * 断言点击动作到发送边界的路径。
 */
export function applyAcpSwitch(
  plan: AcpSwitchPlan,
  deps: ApplyAcpSwitchDeps,
): void {
  if (!plan.preset) {
    if (plan.keepPendingText && plan.pendingText) {
      deps.keepPendingText(plan.pendingText);
    }
    deps.notifyNoConnection();
    return;
  }
  deps.selectPreset(plan.preset);
  if (plan.resendText) deps.resend(plan.resendText);
}
