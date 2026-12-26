"use client";
import { Plus } from "lucide-react";
import { useState } from "react";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { parseQuick } from "@/lib/parse";

/** "+ Add a plan" line. Understands "gym 7am" style times. */
export function InlineAdd({ date, withTime, placeholder = "Add a plan…", defaultTime }: { date: ISODate | null; withTime?: boolean; placeholder?: string; defaultTime?: string }) {
  const [text, setText] = useState("");
  const [time, setTime] = useState(defaultTime ?? "");
  const addTask = useStore((s) => s.addTask);
  const submit = () => {
    const raw = text.trim();
    if (!raw) return;
    const parsed = parseQuick(raw, date ?? undefined);
    addTask({ title: parsed.title || raw, date: parsed.date !== undefined ? parsed.date : date, time: time || parsed.time, duration: parsed.duration });
    setText("");
    setTime(defaultTime ?? "");
  };
  return (
    <form className="mt-2 flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <Plus size={16} className="shrink-0 text-muted" aria-hidden />
      <input aria-label={placeholder} value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} className="min-w-0 flex-1 rounded-lg border-2 border-transparent bg-transparent px-1 py-1 text-[15px] placeholder:text-muted/70 focus:border-line focus:bg-paper focus:outline-none" />
      {withTime && <input type="time" aria-label="Time" value={time} onChange={(e) => setTime(e.target.value)} className="w-[7.75rem] shrink-0 rounded-lg border-2 border-line bg-paper px-1.5 py-0.5 text-sm" />}
    </form>
  );
}
