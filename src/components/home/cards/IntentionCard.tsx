"use client";
import { RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { pickForDate } from "@/lib/selectors";
import { DashCard } from "./DashCard";

/** Handwritten daily prompt + "Today I want to feel…", saved per day. */
export function IntentionCard({ date }: { date: ISODate }) {
  const prompts = useStore((s) => s.intentionPrompts);
  const log = useStore((s) => s.dayLogs[date]);
  const setDayLog = useStore((s) => s.setDayLog);
  const idx = log?.intentionPrompt ?? pickForDate(prompts, date, "intention");
  const [draft, setDraft] = useState(log?.intention ?? "");
  useEffect(() => setDraft(log?.intention ?? ""), [log?.intention, date]);

  return (
    <DashCard id="intention" title="Intention" tint="bg-butter/40" deco={{ variant: "heart", color: "bubblegum", corner: "br" }}
      action={prompts.length > 1 ? (
        <button type="button" aria-label="Another prompt" onClick={() => setDayLog(date, { intentionPrompt: (idx + 1) % prompts.length })} className="rounded-full border-2 border-line bg-paper p-1.5 hover:-rotate-45 transition-transform"><RefreshCw size={14} /></button>
      ) : undefined}>
      <p className="mb-3 text-hand text-[26px] font-bold leading-tight">{prompts[idx % Math.max(1, prompts.length)] ?? "What matters most today?"}</p>
      <label className="mt-auto block">
        <span className="label">Today I want to feel…</span>
        <input className="input text-hand text-xl" value={draft} placeholder="calm, brave, light…" onChange={(e) => setDraft(e.target.value)} onBlur={() => setDayLog(date, { intention: draft.trim() || undefined })} onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()} />
      </label>
    </DashCard>
  );
}
