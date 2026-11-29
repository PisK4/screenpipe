// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ComposioCard } from "@/components/settings/composio-card";
import { commands } from "@/lib/utils/tauri";
import { captureSetupEvent } from "@/lib/onboarding-diagnostics";
import { SetupConnectionError, connectionFailureProperties } from "@/lib/onboarding-connection-error";
import { useGT } from "gt-react";


// Bound UI waits even when a native OAuth window is left open. Aborting does not
// revoke an authorization already completed in the external browser.
function bounded<T>(promise: Promise<T>, signal: AbortSignal, ms = 10_000): Promise<T> {
  return new Promise((resolve, reject) => {
    const cancel = () => { cleanup(); reject(new Error("connection interrupted")); };
    const timer = setTimeout(() => { cleanup(); reject(new SetupConnectionError("timeout")); }, ms);
    const cleanup = () => { clearTimeout(timer); signal.removeEventListener("abort", cancel); };
    signal.addEventListener("abort", cancel, { once: true });
    if (signal.aborted) { cancel(); return; }
    promise.then(value => { cleanup(); resolve(value); }, error => { cleanup(); reject(error); });
  });
}

export function SetupConnections({ disabled, onGmailChange, onBusyChange }: {
  /** 兼容既有调用方；首启不再依赖 Screenpipe 产品账户或 token。 */
  userToken?: string | null;
  disabled: boolean;
  onGmailChange: (connected: boolean) => void;
  onBusyChange: (busy: boolean) => void;
}) {

  const ui = useGT();
  const [calendarConnected, setCalendarConnected] = useState(false);
  const [showGmail, setShowGmail] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const operation = useRef<AbortController | null>(null);
  const running = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    // 只读 Calendar 的本地 OAuth 状态。Gmail 的授权只存在于用户自己的
    // Composio 账户里，本地无法验证，因此不把 Gmail 标记为已连接。
    void bounded(commands.oauthStatus("google-calendar", null), controller.signal)
      .then(result => {
        if (controller.signal.aborted) return;
        setCalendarConnected(result?.status === "ok" && result.data?.connected === true);
      })
      .catch(() => {
        // 状态读取失败按未连接处理，不影响开始使用。
      })
      .finally(() => {
        if (!controller.signal.aborted) onGmailChange(false);
      });
    return () => { controller.abort(); operation.current?.abort(); };
  }, [onGmailChange]);

  async function connectCalendar() {
    if (running.current || disabled) return;
    running.current = true; setBusy(true); onBusyChange(true); setError("");
    const controller = new AbortController(); operation.current = controller;
    const properties = { integration: "google-calendar", source: "onboarding_final_setup", attempt_id: crypto.randomUUID() };
    const started = Date.now();
    captureSetupEvent("onboarding_connection_cta_attempted", properties);
    try {
      const result = await bounded(commands.oauthConnect("google-calendar", null, null), controller.signal, 120_000);
      if (result?.status === "error") throw result.error;
      if (result?.status !== "ok" || result.data?.connected !== true) throw new SetupConnectionError("verification_failed");
      controller.signal.throwIfAborted();
      setCalendarConnected(true);
      captureSetupEvent("google_calendar_connected", { ...properties });
      captureSetupEvent("onboarding_connection_completed", { ...properties, outcome: "connected", request_duration_ms: Date.now() - started });
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(ui("{value1} wasn't connected. Try again or connect later.", { value1: "Calendar" }));
        captureSetupEvent("onboarding_connection_cta_failed", { ...properties, failure_stage: "oauth_connect", ...connectionFailureProperties(failure, "oauth_connect"), request_duration_ms: Date.now() - started, outcome: "retry_available" });
      }
    } finally {
      running.current = false;
      if (!controller.signal.aborted) { setBusy(false); onBusyChange(false); }
    }
  }

  return <div className="mt-3 border-t border-border pt-3 space-y-3">
    <div className="flex gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8 flex-1 gap-2 text-[10px] normal-case"
        disabled={disabled}
        aria-expanded={showGmail}
        onClick={() => setShowGmail(previous => !previous)}
      >
        <img src="/images/gmail.svg" alt="" className="h-3.5 w-3.5" />
        {showGmail ? ui("Hide Gmail setup") : ui("Set up Gmail")}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8 flex-1 gap-2 text-[10px] normal-case"
        disabled={disabled || busy || calendarConnected}
        onClick={() => void connectCalendar()}
        aria-busy={busy}
      >
        <img src="/google-calendar-icon.svg" alt="" className="h-3.5 w-3.5" />
        {busy ? ui("Connecting") : calendarConnected ? ui("Calendar connected") : ui("Connect Calendar")}
      </Button>
    </div>
    {showGmail && <div className="border border-border p-3">
      <ComposioCard toolkit="gmail" />
    </div>}
    {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
  </div>;
}
