"use client";
import clsx from "clsx";
import { format } from "date-fns";
import Link from "next/link";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { fromISO } from "@/lib/date";
import { BG } from "@/lib/theme/colors";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

/** Quick look at one day: set mood, energy and the note without leaving the grid. */
export function DaySheet({ date, onClose }: { date: ISODate | null; onClose: () => void }) {
  const log = useStore((s) => (date ? s.dayLogs[date] : undefined));
  const mood = useStore((s) => s.moodScale.levels);
  const energy = useStore((s) => s.energyScale);
  const setDayLog = useStore((s) => s.setDayLog);
  if (!date) return <Modal open={false} onClose={onClose}>{null}</Modal>;
  const values = Array.from({ length: energy.max - energy.min + 1 }, (_, i) => energy.min + i);

  return (
    <Modal open onClose={onClose} title={format(fromISO(date), "EEEE, MMMM d")}
      footer={<div className="flex justify-between gap-2"><Link href={`/planner?view=day&date=${date}`} className="pill bg-sky on-pastel">Open in Planner</Link><Button variant="ink" onClick={onClose}>Done</Button></div>}>
      <div className="space-y-5">
        <div>
          <p className="label mb-2">Mood</p>
          <div role="radiogroup" aria-label="Mood" className="flex flex-wrap gap-2">
            {mood.map((m, i) => (
              <button key={m.id} type="button" role="radio" aria-checked={log?.mood === i} onClick={() => setDayLog(date, { mood: log?.mood === i ? undefined : i })}
                className={clsx("pill on-pastel", BG[m.color], log?.mood === i ? "ring-2 ring-line ring-offset-2 ring-offset-paper" : "opacity-80")}>
                <span aria-hidden>{m.emoji}</span> {m.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="label mb-2">Energy</p>
          <div role="radiogroup" aria-label="Energy" className="flex gap-1.5">
            {values.map((n) => (
              <button key={n} type="button" role="radio" aria-checked={log?.energy === n} aria-label={energy.labels[n - energy.min] || String(n)}
                onClick={() => setDayLog(date, { energy: log?.energy === n ? undefined : n })}
                className={clsx("h-9 flex-1 rounded-xl border-2 border-line text-sm font-bold", log?.energy !== undefined && n <= log.energy ? "bg-butter on-pastel" : "bg-paper")}>{n}</button>
            ))}
          </div>
        </div>
        <label className="block">
          <span className="label mb-2 block">Note</span>
          <textarea className="paper-lined min-h-[7rem] w-full rounded-xl border-2 border-line bg-paper p-3 font-hand text-xl leading-8"
            value={log?.note ?? ""} onChange={(e) => setDayLog(date, { note: e.target.value })} placeholder="One line is plenty." />
        </label>
      </div>
    </Modal>
  );
}
