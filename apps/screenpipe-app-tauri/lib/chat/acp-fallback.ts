// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
"use client";

import { isHostedScreenpipeProvider } from "@/lib/chat/provider-errors";
import type { AIAgent } from "@/lib/utils/tauri";

/**
 * “Switch to default” 的落点：只接受用户可执行的连接。
 *
 * 排除 ACP（可能再次要求登录）、旧 Screenpipe Cloud（已不可执行）和没有
 * 模型/URL 的未配置项。没有候选时返回 null，调用方必须保留待发送文本并
 * 引导用户去设置，不能把消息重发到原 ACP 或其他未选择的连接。
 */
export function resolveAcpSwitchTarget(
  agents: readonly AIAgent[],
): AIAgent | null {
  const usable = (agent: AIAgent) =>
    agent.provider !== "acp" &&
    !isHostedScreenpipeProvider(agent.provider) &&
    Boolean(agent.model && agent.model.trim() !== "");
  return (
    agents.find((agent) => agent.defaultAgent && usable(agent)) ??
    agents.find(usable) ??
    null
  );
}

export type AcpSwitchPlan = {
  agent: AIAgent | null;
  /** 有可用落点且存在待发送内容时才重发；否则为 null，内容留在输入框。 */
  resendText: string | null;
  /** 无可用落点时保留待发送文本，引导用户显式配置连接。 */
  keepPendingText: boolean;
  /** 已去除首尾空白的待发送内容。 */
  pendingText: string;
};

export function planAcpSwitch(
  agents: readonly AIAgent[],
  pendingText: string | null | undefined,
): AcpSwitchPlan {
  const agent = resolveAcpSwitchTarget(agents);
  const pending = pendingText?.trim() ?? "";
  return {
    agent,
    resendText: agent && pending ? pending : null,
    keepPendingText: !agent && Boolean(pending),
    pendingText: pending,
  };
}

type ApplyAcpSwitchDeps = {
  selectAgent: (agent: AIAgent) => void;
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
  if (!plan.agent) {
    if (plan.keepPendingText && plan.pendingText) {
      deps.keepPendingText(plan.pendingText);
    }
    deps.notifyNoConnection();
    return;
  }
  deps.selectAgent(plan.agent);
  if (plan.resendText) deps.resend(plan.resendText);
}
