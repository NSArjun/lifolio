"use client";
import clsx from "clsx";
import { format } from "date-fns";
import { Shuffle, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { toastDeleted } from "@/store/ui";
import { fromISO } from "@/lib/date";
import { pickForDate } from "@/lib/selectors";
import { BG } from "@/lib/theme/colors";
import { Segmented } from "@/components/ui/Controls";
import { JournalEditor } from "./JournalEditor";
import { ScrapbookLayer, useScrapbook } from "./Scrapbook";
import { ScrapbookTools } from "./ScrapbookTools";

const PAPER = { lined: "paper-lined", dotted: "paper-dotted", plain: "bg-paper" } as const;

/** One day as a paper page: prompt, mood/energy, rich text and a scrapbook layer. */
export function JournalPage({ date }: { date: ISODate }) {
  const prompts = useStore((s) => s.journalPrompts);
  const paper = useStore((s) => s.settings.journalPaper);
  const setSettings = useStore((s) => s.setSettings);
  const log = useStore((s) => s.dayLogs[date]);
  const mood = useStore((s) => s.moodScale.levels);
  const energy = useStore((s) => s.energyScale);
  const setDayLog = useStore((s) => s.setDayLog);
  const hasEntry = useStore((s) => !!s.journal[date]);
  const deleteJournal = useStore((s) => s.deleteJournal);
  const [shift, setShift] = useState(0);
  const [doodling, setDoodling] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const book = useScrapbook(date);
  const prompt = prompts.length ? prompts[(pickForDate(prompts, date, "journal") + shift) % prompts.length] : "";
  const m = log?.mood !== undefined ? mood[log.mood] : undefined;

  return (
    <article className="min-w-0">
      <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-3">
        <ScrapbookTools onAdd={book.add} doodling={doodling} setDoodling={setDoodling} />
        <Segmented size="sm" label="Paper" value={paper} onChange={(v) => setSettings({ journalPaper: v })}
          options={[{ value: "lined", label: "Lined" }, { value: "dotted", label: "Dotted" }, { value: "plain", label: "Plain" }]} />
      </div>
      <div ref={page} onPointerDown={() => book.setSelected(null)}
        className={clsx("print-full relative min-h-[36rem] overflow-hidden rounded-card border-2 border-line px-6 pb-8 pt-6 shadow-hard-lg md:pl-[4.5rem] md:pr-10", PAPER[paper])}>
        <header className="relative mb-4">
          <p className="font-display text-3xl font-extrabold">{format(fromISO(date), "EEEE, MMMM d")}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <div role="radiogroup" aria-label="Mood" className="flex gap-1">
              {mood.map((lv, i) => (
                <button key={lv.id} type="button" role="radio" aria-checked={log?.mood === i} aria-label={lv.label} title={lv.label}
                  onClick={() => setDayLog(date, { mood: log?.mood === i ? undefined : i })}
                  className={clsx("grid h-8 w-8 place-items-center rounded-full border-2 border-line text-base transition-transform hover:-translate-y-0.5", BG[lv.color], log?.mood === i ? "ring-2 ring-line ring-offset-2 ring-offset-paper" : "opacity-60")}>
                  <span aria-hidden>{lv.emoji}</span>
                </button>
              ))}
            </div>
            {m && <span className={clsx("rounded-full border-2 border-line px-2.5 text-xs font-bold on-pastel", BG[m.color])}>{m.label}</span>}
            <label className="ml-1 flex items-center gap-1.5 text-xs font-bold">
              Energy
              <select className="rounded-full border-2 border-line bg-paper px-2 py-0.5 text-xs font-bold" value={log?.energy ?? ""}
                onChange={(e) => setDayLog(date, { energy: e.target.value === "" ? undefined : Number(e.target.value) })}>
                <option value="">–</option>
                {Array.from({ length: energy.max - energy.min + 1 }, (_, i) => energy.min + i).map((n) => <option key={n} value={n}>{n}{energy.labels[n - energy.min] ? ` · ${energy.labels[n - energy.min]}` : ""}</option>)}
              </select>
            </label>
            {hasEntry && (
              <button type="button" className="no-print ml-auto rounded-full p-1.5 text-muted hover:text-ink" aria-label="Delete this entry" onClick={() => toastDeleted("Entry", deleteJournal(date))}>
                <Trash2 size={16} />
              </button>
            )}
          </div>
          {prompt && (
            <p className="mt-3 flex items-start gap-2 text-hand text-2xl leading-8">
              <span className="flex-1">{prompt}</span>
              <button type="button" className="no-print mt-1 rounded-full border-2 border-line bg-paper p-1.5 shadow-hard-xs hover:bg-butter" aria-label="Another prompt" onClick={() => setShift(shift + 1)}>
                <Shuffle size={14} />
              </button>
            </p>
          )}
        </header>
        <JournalEditor key={date} date={date} placeholder="Start anywhere. A sentence is enough." />
        <ScrapbookLayer book={book} page={page} doodling={doodling} />
      </div>
    </article>
  );
}
