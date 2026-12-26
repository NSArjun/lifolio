import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { formatTime, relativeLabel } from "@/lib/date";
import type { Parsed } from "@/lib/parse";

type Doc = { type: "doc"; content: unknown[] };

/** Append one paragraph to a day's journal entry (creating it if needed). */
export function appendJournalLine(date: ISODate, line: string) {
  const s = useStore.getState();
  const prev = s.journal[date];
  const doc: Doc = prev?.content && typeof prev.content === "object" ? structuredClone(prev.content as Doc) : { type: "doc", content: [] };
  doc.content = [...(doc.content ?? []), { type: "paragraph", content: [{ type: "text", text: line }] }];
  s.saveJournal(date, { content: doc, text: prev?.text ? `${prev.text}\n${line}` : line });
}

/** Human summary of where a parsed plan will land. */
export function describePlan(p: Parsed, today: ISODate, fmt: "12h" | "24h"): string {
  if (p.date === null) return "Inbox";
  const d = p.date ?? today;
  return [relativeLabel(d, today), p.time && formatTime(p.time, fmt), p.duration && `${p.duration} min`].filter(Boolean).join(" · ");
}
