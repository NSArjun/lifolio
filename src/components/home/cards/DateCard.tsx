"use client";
import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { useUI } from "@/store/ui";
import { addDaysISO, fromISO, weekOf } from "@/lib/date";
import { getDayProgress, getTasksForDate } from "@/lib/selectors";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { delight, dur, SPRING, tx } from "@/lib/motion";
import { DashCard } from "./DashCard";
import { PartyHat } from "./PartyHat";

/** Giant day number that flips like a tear-off calendar page, plus a week strip. */
export function DateCard({ date, today }: { date: ISODate; today: ISODate }) {
  const level = useAnimationLevel();
  const weekStart = useStore((s) => s.settings.weekStartsOn);
  const tasks = useStore((s) => s.tasks);
  const habits = useStore((s) => s.habits);
  const logs = useStore((s) => s.habitLogs);
  const birthday = useStore((s) => s.profile.birthday);
  const eggs = useStore((s) => s.settings.easterEggs);
  const setSelected = useUI((s) => s.setSelectedDate);
  const [anchor, setAnchor] = useState(date);
  const week = weekOf(anchor, weekStart);
  const p = getDayProgress(tasks, habits, logs, date);
  const left = p.total - p.done;
  const d = fromISO(date);
  const isBirthday = eggs && !!birthday && date.slice(5) === birthday && date === today;
  const pick = (iso: ISODate) => setSelected(iso === today ? null : iso);

  return (
    <DashCard id="date" deco={{ variant: "starburst", color: "butter", corner: "tr" }}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
        <div className="relative" style={{ perspective: 600 }}>
          {isBirthday && <PartyHat />}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={date}
              className="font-display text-giant font-extrabold tabular-nums"
              style={{ transformOrigin: "50% 0%" }}
              initial={{ rotateX: level === "off" ? 0 : -70, opacity: 0 }}
              animate={{ rotateX: 0, opacity: 1, transition: { duration: dur(level, 0.32), ease: [0.22, 1, 0.36, 1] } }}
              exit={{ rotateX: level === "off" ? 0 : 80, y: level === "off" ? 0 : 20, opacity: 0, transition: { duration: dur(level, 0.22) } }}
            >
              {format(d, "d")}
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="pb-2">
          <p className="font-display text-2xl font-extrabold">{format(d, "EEEE")}</p>
          <p className="text-muted">{format(d, "MMMM d, yyyy")}</p>
          <p className="mt-2 text-hand text-2xl leading-tight">
            {p.total === 0 ? "A blank page. Lovely." : left === 0 ? "All done. Go be proud." : `${left} ${left === 1 ? "thing" : "things"} left to do. One at a time.`}
          </p>
        </div>
      </div>
      <div className="mt-5 flex items-center gap-1">
        <button type="button" aria-label="Previous week" onClick={() => setAnchor(addDaysISO(anchor, -7))} className="rounded-full border-2 border-line p-1 hover:bg-ink/5"><ChevronLeft size={16} /></button>
        <div className="grid flex-1 grid-cols-7 gap-1" role="listbox" aria-label="Pick a day">
          {week.map((iso) => {
            const sel = iso === date;
            const has = getTasksForDate(tasks, iso).length > 0;
            return (
              <button key={iso} type="button" role="option" aria-selected={sel} onClick={() => pick(iso)} className="relative flex flex-col items-center rounded-full py-1.5 text-xs font-bold">
                {sel && <motion.span layoutId="week-pill" className="absolute inset-0 rounded-full bg-ink" transition={tx(level, SPRING.ui)} />}
                <span className={clsx("relative", sel ? "text-cream" : "text-muted")}>{format(fromISO(iso), "EEEEE")}</span>
                <span className={clsx("relative font-display text-base", sel ? "text-cream" : iso === today ? "underline decoration-2 underline-offset-2" : "")}>{format(fromISO(iso), "d")}</span>
                <span className={clsx("relative mt-0.5 h-1.5 w-1.5 rounded-full", has ? (sel ? "bg-cream" : "bg-ink") : "bg-transparent")} />
              </button>
            );
          })}
        </div>
        <button type="button" aria-label="Next week" onClick={() => setAnchor(addDaysISO(anchor, 7))} className="rounded-full border-2 border-line p-1 hover:bg-ink/5"><ChevronRight size={16} /></button>
      </div>
      {date !== today && (
        <button type="button" onClick={() => { setSelected(null); setAnchor(today); }} className="mt-2 self-start text-sm font-semibold underline underline-offset-2">
          Back to today
        </button>
      )}
      {isBirthday && delight(level) && <span className="sr-only">Happy birthday!</span>}
    </DashCard>
  );
}
