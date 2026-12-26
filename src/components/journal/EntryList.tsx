"use client";
import clsx from "clsx";
import { format } from "date-fns";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { addDaysISO, fromISO } from "@/lib/date";
import { BG } from "@/lib/theme/colors";

/** Searchable, filterable list of entries, with "On this day" above. */
export function EntryList({ selected, today, onSelect }: { selected: ISODate; today: ISODate; onSelect: (d: ISODate) => void }) {
  const journal = useStore((s) => s.journal);
  const logs = useStore((s) => s.dayLogs);
  const mood = useStore((s) => s.moodScale.levels);
  const [q, setQ] = useState("");
  const [moodFilter, setMoodFilter] = useState<number | null>(null);
  const [month, setMonth] = useState("");
  const entries = useMemo(() => Object.values(journal).filter((e) => e.text.trim() || e.scrapbook.length).sort((a, b) => b.date.localeCompare(a.date)), [journal]);
  const months = Array.from(new Set(entries.map((e) => e.date.slice(0, 7))));
  const shown = entries.filter((e) =>
    (!q || e.text.toLowerCase().includes(q.toLowerCase())) && (moodFilter === null || logs[e.date]?.mood === moodFilter) && (!month || e.date.startsWith(month)));
  const md = today.slice(5);
  const echoes = entries.filter((e) => e.date !== today && (e.date.slice(5) === md || e.date === addDaysISO(today, -30) || e.date === addDaysISO(today, -7)));

  return (
    <aside className="no-print space-y-4">
      {echoes.length > 0 && (
        <section className="rounded-card border-2 border-line bg-bubblegum/40 p-4 shadow-hard" aria-label="On this day">
          <h2 className="mb-2 font-display text-lg font-extrabold">On this day</h2>
          {echoes.map((e) => (
            <button key={e.date} type="button" onClick={() => onSelect(e.date)} className="block w-full rounded-xl p-1.5 text-left hover:bg-paper/70">
              <span className="text-xs font-bold text-muted">{e.date.slice(5) === md ? (() => { const y = Number(today.slice(0, 4)) - Number(e.date.slice(0, 4)); return `${y} ${y === 1 ? "year" : "years"} ago`; })() : `${Math.round((fromISO(today).getTime() - fromISO(e.date).getTime()) / 86_400_000)} days ago`}</span>
              <span className="line-clamp-2 block font-hand text-lg leading-6">{e.text.split("\n")[0]}</span>
            </button>
          ))}
        </section>
      )}
      <div className="space-y-2">
        <label className="flex items-center gap-2 rounded-xl border-2 border-line bg-paper px-3 py-2 shadow-hard-xs">
          <Search size={16} className="text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search entries" aria-label="Search entries" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </label>
        <div className="flex flex-wrap items-center gap-1.5">
          {mood.map((lv, i) => (
            <button key={lv.id} type="button" aria-pressed={moodFilter === i} aria-label={`Only ${lv.label} days`} onClick={() => setMoodFilter(moodFilter === i ? null : i)}
              className={clsx("h-7 w-7 rounded-full border-2 border-line text-sm", BG[lv.color], moodFilter === i ? "ring-2 ring-line ring-offset-1 ring-offset-cream" : "opacity-60")}>
              <span aria-hidden>{lv.emoji}</span>
            </button>
          ))}
          <select value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Filter by month" className="ml-auto rounded-full border-2 border-line bg-paper px-2 py-0.5 text-xs font-bold">
            <option value="">All months</option>
            {months.map((m) => <option key={m} value={m}>{format(fromISO(`${m}-01`), "MMMM yyyy")}</option>)}
          </select>
        </div>
      </div>
      <ul className="space-y-2.5">
        {shown.map((e) => {
          const lv = logs[e.date]?.mood !== undefined ? mood[logs[e.date].mood!] : undefined;
          return (
            <li key={e.date}>
              <button type="button" onClick={() => onSelect(e.date)} aria-current={selected === e.date}
                className={clsx("block w-full rounded-2xl border-2 border-line p-3 text-left shadow-hard-sm transition-transform hover:-translate-y-0.5", selected === e.date ? "bg-butter/60" : "bg-card")}>
                <span className="flex items-center gap-2">
                  <span className="text-sm font-extrabold">{format(fromISO(e.date), "EEE, MMM d")}</span>
                  {lv && <span className={clsx("rounded-full border-2 border-line px-2 text-[11px] font-bold on-pastel", BG[lv.color])}>{lv.label}</span>}
                </span>
                <span className="mt-1 line-clamp-2 block text-sm text-muted">{e.text || "A scrapbook page"}</span>
              </button>
            </li>
          );
        })}
        {!shown.length && <li className="px-1 text-sm text-muted">{entries.length ? "No entries match." : "Your entries will collect here."}</li>}
      </ul>
    </aside>
  );
}
