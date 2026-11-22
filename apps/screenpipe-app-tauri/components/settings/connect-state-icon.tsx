// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { Download, Loader2, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";

export type ConnectToolPhase = "idle" | "busy" | "error";

/**
 * MCP 连接按钮的固定槽图标：状态切换以 150ms 透明度交叉，
 * 槽尺寸不变，避免按钮内文字跳动。连接成功后调用方切到 Disconnect。
 */
export function ConnectStateIcon({ phase }: { phase: ConnectToolPhase }) {
  const base =
    "absolute inset-0 h-3 w-3 transition-opacity duration-150 motion-reduce:transition-none";
  return (
    <span
      aria-hidden="true"
      data-testid="connect-state-icon"
      data-state={phase}
      className="relative h-3 w-3 shrink-0"
    >
      <Loader2
        data-icon="busy"
        className={cn(
          base,
          phase === "busy"
            ? "opacity-100 animate-spin motion-reduce:animate-none"
            : "opacity-0",
        )}
      />
      <RotateCw
        data-icon="error"
        className={cn(base, phase === "error" ? "opacity-100" : "opacity-0")}
      />
      <Download
        data-icon="idle"
        className={cn(base, phase === "idle" ? "opacity-100" : "opacity-0")}
      />
    </span>
  );
}
