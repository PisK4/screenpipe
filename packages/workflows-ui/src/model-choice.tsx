// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

"use client";
import { useEffect, useId, useRef, useState } from "react";
import { type ConfidentialVerificationSource } from "./confidential-verification";

import { ChevronDown, Shield, Sparkles } from "lucide-react";
import styles from "./model-choice.module.css";
import { useGT, msg, useMessages } from "gt-react";


export type WorkflowModelMode = "private" | `agent:${string}`;
export function isWorkflowAgent(mode: string): mode is `agent:${string}` {
  return mode.startsWith("agent:") && mode.slice(6).trim().length > 0;
}
export type WorkflowModelPreference = {
  verification?: ConfidentialVerificationSource;
  /** 未选择时返回 null；调用方不得回退到官方模型。 */
  load(): Promise<WorkflowModelMode | null>;
  save(mode: WorkflowModelMode): Promise<void>;
};
export const WORKFLOW_MODELS = {
  private: { label: msg("Private (retired)"), model: "glm-5.3-flash-reap50-iq3m", description: msg("This model is no longer available. Choose another AI model.") },
} as const;
export function parseWorkflowModel(text: string | null): WorkflowModelMode | null {
  if (text === null) return null;
  const mode = JSON.parse(text)?.mode;
  // 旧版默认 Intelligent 已随官方托管通道退役：按尚未选择处理。
  if (mode === "intelligent") return null;
  if (mode !== "private" && !(typeof mode === "string" && isWorkflowAgent(mode))) throw new Error("Could not read your saved AI choice.");
  return mode;
}
export function WorkflowModelControl({ preference }: { preference: WorkflowModelPreference }) {
  const ui = useGT();
  const uiMessages = useMessages();
  const [mode, setMode] = useState<WorkflowModelMode | null>(null);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    const refresh = () => {
      preference.load().then(value => { if (active) { setMode(value); setError(""); } })
        .catch(() => { if (active) { setMode(null); setError(ui("Could not read your AI choice. Select it again.")); } });
    };
    refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("workflows:model-changed", refresh);
    return () => {
      active = false;
      window.removeEventListener("focus", refresh);
      window.removeEventListener("workflows:model-changed", refresh);
    };
  }, [preference]);
  return <div ref={root} className={styles.control} onKeyDown={event => {
    if (event.key === "Escape" && open) { event.preventDefault(); setOpen(false); trigger.current?.focus(); }
  }}>
    <button ref={trigger} type="button" className={styles.trigger} aria-label={ui("Workflows AI")} aria-expanded={open} aria-controls={menuId}
      onClick={() => setOpen(!open)}>
      {mode === "private" ? <Shield size={15} aria-hidden="true" /> : <Sparkles size={15} aria-hidden="true" />}
      <span>{mode ? isWorkflowAgent(mode) ? mode.slice(6) : uiMessages(WORKFLOW_MODELS.private.label) : ui("Choose AI")}</span><ChevronDown size={13} aria-hidden="true" />
    </button>
    {open && <div id={menuId} className={styles.menu} role="dialog" aria-label={ui("Workflows AI")}>
      <p>{ui("Choose an AI agent in Settings → AI agents to run workflows.")}</p>
      {mode === "private" && <p role="alert">{ui("Private AI is no longer available. Choose another AI model to continue.")}</p>}
      <p>{ui("Applies to new chats and workflow updates.")}</p>
    </div>}
    {error && <span role="alert" className={styles.error}>{error}</span>}
  </div>;
}
