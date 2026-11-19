// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { isRetiredHostedPreset, RETIRED_ENCLAVE_MESSAGE } from "@/lib/retired-enclave-models";
import {
  WORKFLOW_MODELS,
  type WorkflowModelMode,
} from "@screenpipe/workflows-ui";
import { getStore } from "@/lib/hooks/use-settings";
import { applyResolvedModelLimits } from "@/lib/model-metadata";
import { buildPiProviderConfigFromPreset } from "@/lib/ai/resolve-connection";
import type {
  AIConnection,
  AIPreset,
  PiProviderConfig,
} from "@/lib/utils/tauri";

// Workflows uses the Pi tool/event contract. External ACP agents are not model presets.
export const supportsWorkflowPreset = (preset: AIPreset) => {
  if (isRetiredHostedPreset(preset)) return false;
  // 已绑定连接：执行身份由连接协议派生，旧 provider 缺失/null/未知不构成拒绝。
  if (preset.connectionId?.trim()) return preset.provider !== "acp";
  return (
    preset.provider != null &&
    [
      "screenpipe-cloud",
      "openai",
      "openai-chatgpt",
      "anthropic",
      "custom",
      "native-ollama",
      "pi",
    ].includes(preset.provider)
  );
};

export async function resolveWorkflowProvider(
  mode: WorkflowModelMode,
  config: PiProviderConfig,
): Promise<PiProviderConfig> {
  if (mode === "private") throw new Error(RETIRED_ENCLAVE_MESSAGE);
  if (mode === "intelligent") {
    return {
      ...config,
      provider: "screenpipe-cloud",
      model: WORKFLOW_MODELS[mode].model,
      url: "",
      apiKey: null,
      acpAgent: null,
      backend: null,
      maxContextChars: null,
    };
  }
  const settings = await (
    await getStore()
  ).get<{ aiPresets?: AIPreset[]; aiConnections?: AIConnection[] }>("settings");
  const selected = settings?.aiPresets?.find(
    (preset) => preset.id === mode.slice(7),
  );
  if (
    !selected ||
    !supportsWorkflowPreset(selected) ||
    !selected.model?.trim()
  ) {
    throw new Error(
      "Your Workflows AI preset is missing or unsupported. Choose an AI preset again.",
    );
  }
  const preset = applyResolvedModelLimits(selected);
  // 用户 preset 一律通过连接解析；缺连接/模型时抛出带 code 的错误，
  // 由界面引导修复，绝不回退到 Cloud 或其他连接。
  const resolved = buildPiProviderConfigFromPreset(
    preset,
    settings?.aiConnections ?? [],
    {
      maxTokens: config.maxTokens ?? undefined,
      systemPrompt: [config.systemPrompt, preset.prompt]
        .filter(Boolean)
        .join("\n\n"),
    },
  );
  return {
    ...config,
    ...resolved,
    // Workflows 走 Pi 的 tool/event 合同，不使用 ACP 后端。
    acpAgent: null,
    backend: null,
  };
}
