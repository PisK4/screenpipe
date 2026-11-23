// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Check } from "lucide-react";
import type { WorkflowMap } from "./model";
import { readWorkflowAnswers, writeWorkflowAnswers } from "./workflow-answers";
import styles from "./workflow-question.module.css";

const EXTRA = "Anything else we should know?";
export function WorkflowQuestions({ workflow, save }: {
  workflow: WorkflowMap;
  save?: (correction: string) => Promise<WorkflowMap>;
}) {
  const questions = [...new Set((workflow.openQuestions ?? []).map(q => q.trim()).filter(q => q && q !== EXTRA))];
  const fields = [...questions, EXTRA];
  const initial = () => Object.fromEntries(readWorkflowAnswers(workflow.userCorrection).map(a => [a.question, a.answer]));
  const [answers, setAnswers] = useState<Record<string, string>>(initial);
  const [saved, setSaved] = useState<Record<string, string>>(initial);
  const baseline = useRef(saved);
  const locked = useRef(new Set(Object.keys(saved).filter(q => saved[q])));
  useEffect(() => {
    const latest = Object.fromEntries(readWorkflowAnswers(workflow.userCorrection).map(a => [a.question, a.answer]));
    const prior = baseline.current;
    setAnswers(current => ({ ...latest, ...Object.fromEntries(Object.entries(current).filter(([q, a]) => a !== (prior[q] ?? ""))) }));
    Object.keys(latest).filter(q => latest[q] !== prior[q]).forEach(q => locked.current.add(q));
    baseline.current = latest; setSaved(latest);
  }, [workflow.userCorrection]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const saving = useRef(false);
  const id = useId();
  const changed = fields.some(q => (answers[q] ?? "").trim() !== (saved[q] ?? "").trim());
  function manual(question: string, value: string) {
    locked.current.add(question);
    setAnswers(a => ({ ...a, [question]: value })); setNotice("");
  }
  async function submit() {
    if (!save || !changed || saving.current) return;
    saving.current = true; setBusy(true); setError(""); setNotice("");
    try {
      const next = await save(writeWorkflowAnswers(workflow.userCorrection, fields.filter(q => (answers[q] ?? "").trim() !== (saved[q] ?? "").trim()).map(question => ({ question, answer: answers[question] ?? "" }))));
      const persisted = Object.fromEntries(readWorkflowAnswers(next.userCorrection).map(a => [a.question, a.answer]));
      baseline.current = persisted; setAnswers(persisted); setSaved(persisted); Object.keys(persisted).forEach(q => locked.current.add(q)); setNotice("Answers saved for the next workflow update.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn’t save answers. Your draft is still here. Try again."); }
    finally { saving.current = false; setBusy(false); }
  }
  if (!questions.length) return null;
  const answered = questions.filter(q => answers[q]?.trim()).length;
  return <section className={styles.questions} aria-label="Questions and feedback">
    <div className={styles.heading}>
      <div><h2>Help make this workflow accurate</h2><p className={styles.hint}>{save ? "Answer what you know. Skip anything you’re unsure about." : "Answers are unavailable in this view."}</p></div>
    </div>
    <p className={styles.progress} role="status">{answered} of {questions.length} answered · All optional</p>
    <form onSubmit={e => { e.preventDefault(); void submit(); }}>
      {fields.map((question, index) => <div key={question} className={styles.field}>
        <label htmlFor={`${id}-${index}`}><span className={styles.number}>{index < questions.length ? String(index + 1).padStart(2, "0") : ""}</span><span>{question}</span>{answers[question]?.trim() && <Check size={16} aria-label="Answered" />}</label>
        <div className={styles.answer}>
          {question === EXTRA && <p className={styles.hint}>Add a missing step, an exception, or other feedback.</p>}
          <textarea id={`${id}-${index}`} aria-label={question} rows={question === EXTRA ? 3 : 2} maxLength={4000} value={answers[question] ?? ""} placeholder={question === EXTRA ? "Add any other feedback…" : "Your answer…"} disabled={!save || busy} onChange={e => manual(question, e.target.value)} />
          <div className={styles.fieldActions}>
            {question !== EXTRA && <label><input type="checkbox" checked={answers[question] === "Not sure"} disabled={!save || busy} onChange={e => manual(question, e.target.checked ? "Not sure" : "")} />Not sure</label>}
            {answers[question]?.trim() && <button type="button" disabled={!save || busy} onClick={() => manual(question, "")}>Clear</button>}
          </div>
        </div>
      </div>)}
      {error && <p className={styles.error} role="alert">{error}</p>}
      {save && <div className={styles.actions}><span role="status">{notice || "Saved answers refine future workflow updates."}</span><button type="submit" disabled={!changed || busy}>{busy ? "Saving…" : "Save answers"}</button></div>}
    </form>
  </section>;
}
