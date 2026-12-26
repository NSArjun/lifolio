"use client";
import { NotebookPen } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { DashCard } from "./DashCard";

/** Auto-saving free text for the day. */
export function NoteCard({ date }: { date: ISODate }) {
  const note = useStore((s) => s.dayLogs[date]?.note ?? "");
  const setDayLog = useStore((s) => s.setDayLog);
  const [draft, setDraft] = useState(note);
  const [saved, setSaved] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => { setDraft(note); setSaved(true); }, [date]); // eslint-disable-line react-hooks/exhaustive-deps

  const onChange = (v: string) => {
    setDraft(v);
    setSaved(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setDayLog(date, { note: v.trim() ? v : undefined }); setSaved(true); }, 500);
  };

  return (
    <DashCard id="note" title="Day note" icon={<NotebookPen size={18} />} action={<span className="text-[11px] font-bold uppercase tracking-wider text-muted" aria-live="polite">{saved ? "Saved" : "Saving…"}</span>}>
      <textarea
        aria-label="Day note"
        value={draft}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Thoughts, reminders, little wins…"
        className="paper-lined min-h-[9rem] w-full flex-1 resize-none rounded-2xl border-2 border-line px-4 py-[7px] pl-16 text-hand text-xl leading-[32px] placeholder:text-muted/60 focus:outline-none focus:shadow-hard-sm"
      />
    </DashCard>
  );
}
