"use client";
import clsx from "clsx";
import { motion } from "framer-motion";
import { Smile } from "lucide-react";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { BG } from "@/lib/theme/colors";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { SPRING, tx } from "@/lib/motion";
import { DashCard } from "./DashCard";

/** The user's mood scale and energy scale for the day. */
export function MoodCard({ date }: { date: ISODate }) {
  const level = useAnimationLevel();
  const mood = useStore((s) => s.moodScale.levels);
  const energy = useStore((s) => s.energyScale);
  const log = useStore((s) => s.dayLogs[date]);
  const setDayLog = useStore((s) => s.setDayLog);
  const energyValues = Array.from({ length: energy.max - energy.min + 1 }, (_, i) => energy.min + i);

  return (
    <DashCard id="mood" title="Mood & energy" icon={<Smile size={18} />}>
      <div role="radiogroup" aria-label="Mood" className="flex flex-wrap gap-2">
        {mood.map((m, i) => {
          const on = log?.mood === i;
          return (
            <button key={m.id} type="button" role="radio" aria-checked={on} onClick={() => setDayLog(date, { mood: on ? undefined : i })}
              className={clsx("relative flex min-w-[4.25rem] flex-1 flex-col items-center gap-0.5 rounded-2xl border-2 border-line px-2 py-2 transition-transform hover:-translate-y-0.5", on ? clsx(BG[m.color], "on-pastel shadow-hard-sm") : "bg-paper")}>
              <span className="text-2xl leading-none" aria-hidden>{m.emoji}</span>
              <span className="text-xs font-bold">{m.label}</span>
              {on && <motion.span layoutId={`mood-ring-${date}`} className="absolute inset-[-5px] rounded-[18px] border-2 border-dashed border-line" transition={tx(level, SPRING.ui)} />}
            </button>
          );
        })}
      </div>
      <div className="mt-4">
        <p className="label">Energy {log?.energy !== undefined && <span className="normal-case tracking-normal text-ink">· {energy.labels[log.energy - energy.min] || log.energy}</span>}</p>
        <div role="radiogroup" aria-label="Energy" className="flex gap-1.5">
          {energyValues.map((n) => {
            const on = log?.energy !== undefined && n <= log.energy;
            return (
              <button key={n} type="button" role="radio" aria-checked={log?.energy === n} aria-label={`${n}${energy.labels[n - energy.min] ? ` – ${energy.labels[n - energy.min]}` : ""}`}
                onClick={() => setDayLog(date, { energy: log?.energy === n ? undefined : n })}
                className={clsx("h-9 flex-1 rounded-xl border-2 border-line text-sm font-bold transition-colors", on ? "bg-butter on-pastel" : "bg-paper")}>
                {n}
              </button>
            );
          })}
        </div>
      </div>
    </DashCard>
  );
}
