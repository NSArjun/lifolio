"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@/store";
import { useNow } from "@/lib/hooks/useNow";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { addDaysISO, greetingFor, timeOfDay, todayISO, yearProgress } from "@/lib/date";
import { getDayProgress } from "@/lib/selectors";
import { isNightOwlHour, unlockWithToast } from "@/lib/eggs";
import { ProgressBar } from "@/components/ui/ProgressRing";
import type { ISODate } from "@/lib/types";
import { HeroScene } from "./HeroScene";
import { QuoteRotator } from "./QuoteRotator";
import { HeroChips } from "./HeroChips";

/** Calm hero: animated landscape, greeting, rotating quote, summary chips, year bar. */
export function Hero({ date }: { date: ISODate }) {
  const now = useNow();
  const today = todayISO(now);
  const level = useAnimationLevel();
  const name = useStore((s) => s.profile.name);
  const eggsOn = useStore((s) => s.settings.easterEggs);
  const year = useStore((s) => s.settings.focusYear);
  const coffee = useStore((s) => s.eggs.coffeeDate === today);
  const tasks = useStore((s) => s.tasks);
  const habits = useStore((s) => s.habits);
  const logs = useStore((s) => s.habitLogs);
  const dayLogs = useStore((s) => s.dayLogs);
  const top = useStore((s) => s.moodScale.levels.length - 1);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);

  const nightOwl = eggsOn && isNightOwlHour(now);
  const tod = nightOwl ? "night" : timeOfDay(now.getHours());
  const progress = getDayProgress(tasks, habits, logs, date).pct;
  const jump = eggsOn && [0, 1, 2, 3, 4].every((i) => dayLogs[addDaysISO(today, -i)]?.mood === top);
  const yp = yearProgress(today, year);
  const loop = level !== "off";

  useEffect(() => { if (nightOwl) unlockWithToast("moon"); }, [nightOwl]);
  const greeting = useMemo(() => `${greetingFor(now.getHours())}${name ? `, ${name}` : ""}`, [now, name]);

  return (
    <section
      ref={ref}
      aria-label="Today at a glance"
      className="relative mb-6 overflow-hidden rounded-[26px] border-2 border-line shadow-hard md:mb-8 md:h-[320px]"
      onMouseMove={(e) => {
        if (level !== "full" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        setPointer({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 });
      }}
      onMouseLeave={() => setPointer({ x: 0, y: 0 })}
    >
      <HeroScene tod={tod} progress={progress} loop={loop} parallax={level === "full"} pointer={pointer} nightcap={nightOwl} steam={coffee && tod !== "night"} jump={jump} onLeafDrop={eggsOn ? () => {} : undefined} />
      <div className="relative flex h-full flex-col justify-between gap-4 p-4 pb-7 md:p-6 md:pb-8">
        <div className="max-w-[min(100%,540px)] rounded-[20px] bg-paper/95 px-4 py-3.5 md:px-5 md:py-4" style={{ boxShadow: "0 0 32px 18px rgb(var(--paper) / 0.55)" }}>
          <p className="mb-2 text-sm font-bold uppercase tracking-wider text-muted">{greeting}</p>
          <QuoteRotator date={today} night={nightOwl} />
        </div>
        <div className="max-w-full md:max-w-[78%]">
          <HeroChips date={date} today={today} />
        </div>
      </div>
      <div className="absolute inset-x-4 bottom-2.5 flex items-center gap-2 md:inset-x-6">
        <div className="flex-1"><ProgressBar value={yp} height={8} color="butter" label={`${year} is ${Math.round(yp * 100)}% complete`} /></div>
        <span className="rounded-full bg-paper/90 px-2 text-[11px] font-bold">{year} · {Math.round(yp * 100)}%</span>
      </div>
    </section>
  );
}
