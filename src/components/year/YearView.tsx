"use client";
import clsx from "clsx";
import { format } from "date-fns";
import { useMemo } from "react";
import type { ColorKey, ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { useToday } from "@/lib/hooks/useNow";
import { addDaysISO, fromISO, MONTH_SHORT, yearProgress } from "@/lib/date";
import { effectiveRegion, getStepsForMonth, getTasksForDate, getYearLabels, isWeekendISO } from "@/lib/selectors";
import { hasExactHolidays } from "@/lib/presets/holidays";
import { BG } from "@/lib/theme/colors";
import { PageHeader } from "@/components/shell/PageHeader";
import { ProgressBar } from "@/components/ui/ProgressRing";
import { Checkbox } from "@/components/ui/Checkbox";
import { MiniMonth, type MiniLabel } from "./MiniMonth";
import { NewYearPaper } from "./NewYearPaper";

export function YearView() {
  const today = useToday();
  const year = useStore((s) => s.settings.focusYear);
  const weekStart = useStore((s) => s.settings.weekStartsOn);
  const region = useStore((s) => effectiveRegion(s.settings));
  const indian = useStore((s) => s.settings.calendarStyle === "indian");
  const tasks = useStore((s) => s.tasks);
  const special = useStore((s) => s.specialDates);
  const goals = useStore((s) => s.goals);
  const toggleStep = useStore((s) => s.toggleStep);

  const dots = useMemo(() => {
    const out: Record<ISODate, number> = {};
    for (let d = `${year}-01-01`; d.startsWith(String(year)); d = addDaysISO(d, 1)) {
      const n = getTasksForDate(tasks, d).filter((t) => t.recurrence.type === "none").length;
      if (n) out[d] = n;
    }
    return out;
  }, [tasks, year]);
  const keyDates = useMemo(() => getYearLabels(year, special, region), [year, special, region]);
  const labels = useMemo(() => {
    const out: Record<ISODate, MiniLabel> = {};
    for (const k of keyDates) out[k.date] ??= { color: k.color, label: k.label, kind: k.kind === "holiday" || k.kind === "festival" ? k.kind : "special" };
    return out;
  }, [keyDates]);
  const offDays = useMemo(() => {
    let weekend = 0;
    for (let d = `${year}-01-01`; d.startsWith(String(year)); d = addDaysISO(d, 1)) if (isWeekendISO(d)) weekend++;
    const gazetted = keyDates.filter((k) => k.kind === "holiday");
    return { weekend, publicDays: gazetted.length, onWeekend: gazetted.filter((k) => isWeekendISO(k.date)).length, festivals: keyDates.filter((k) => k.kind === "festival").length };
  }, [keyDates, year]);
  const progress = yearProgress(today, year);
  const started = today >= `${year}-01-01`;
  const daysToGo = Math.max(0, Math.round((fromISO(`${year}-01-01`).getTime() - fromISO(today).getTime()) / 86_400_000));

  return (
    <>
      <PageHeader title={String(year)} subtitle="The whole year on one page. Tap a month to plan it." />
      <NewYearPaper year={year} today={today} />
      <div className="mb-6 max-w-xl">
        <p className="mb-1 text-sm font-bold">{started ? `${Math.round(progress * 100)}% of ${year} lived` : `${daysToGo} ${daysToGo === 1 ? "day" : "days"} until ${year} begins`}</p>
        <ProgressBar value={progress} color="coral" label={`${year} progress`} />
      </div>
      {indian && (
        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border-2 border-line bg-card px-4 py-2.5 text-xs font-bold shadow-hard-sm" aria-label="Calendar legend">
          <span className="font-display text-sm font-extrabold">Indian calendar</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-4 w-4 rounded-full bg-coral/[0.08] ring-1 ring-coral-deep/30" />Weekend · {offDays.weekend}</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-4 w-4 rounded-full bg-coral/30" />Gazetted holiday · {offDays.publicDays}</span>
          {offDays.festivals > 0 && <span className="inline-flex items-center gap-1.5"><span className="h-4 w-4 rounded-full bg-butter/40 ring-1 ring-inset ring-butter-deep/45" />Festival · {offDays.festivals}</span>}
          {offDays.onWeekend > 0 && <span className="text-muted">{offDays.onWeekend} holidays fall on a weekend this year</span>}
          {!hasExactHolidays("in", year) && <span className="text-muted">Exact holiday dates for {year} aren&apos;t loaded yet; showing fixed national holidays.</span>}
        </div>
      )}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {MONTH_SHORT.map((_, m) => <MiniMonth key={m} year={year} month={m} weekStart={weekStart} today={today} dots={dots} labels={labels} weekends={indian} />)}
        </div>
        <aside className="space-y-4">
          <section className="rounded-card border-2 border-line bg-card p-4 shadow-hard" aria-label="Key dates">
            <h2 className="mb-2 font-display text-xl font-extrabold">Key dates</h2>
            {!keyDates.length && <p className="text-sm text-muted">Add birthdays and anniversaries in Settings, or pick a holiday region.</p>}
            <ul className="max-h-[22rem] space-y-1.5 overflow-y-auto pr-1">
              {keyDates.map((k) => (
                <li key={`${k.date}${k.label}`} className={clsx("flex items-center gap-2 text-sm", k.date < today && "opacity-50")}>
                  <span className="w-12 shrink-0 text-xs font-bold tabular-nums text-muted">{format(fromISO(k.date), "MMM d")}</span>
                  <span className={clsx("h-3 w-3 shrink-0 rounded-full border-[1.5px] border-line", BG[k.color])} />
                  <span className="truncate font-semibold">{k.label}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-card border-2 border-line bg-butter/35 p-4 shadow-hard" aria-label="Goal steps by month">
            <h2 className="mb-2 font-display text-xl font-extrabold">Goal steps</h2>
            {!goals.some((g) => g.steps.some((s) => s.month !== undefined)) && <p className="text-sm text-muted">Give a goal step a month and it lands here.</p>}
            {MONTH_SHORT.map((label, m) => {
              const steps = getStepsForMonth(goals, m);
              if (!steps.length) return null;
              return (
                <div key={label} className="mb-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
                  <ul>
                    {steps.map(({ goal, step }) => (
                      <li key={step.id} className="flex items-center gap-2 py-0.5 text-sm">
                        <Checkbox size={16} checked={step.done} color={goal.color} onChange={() => toggleStep(goal.id, step.id)} label={step.text} />
                        <span className={clsx("truncate font-semibold", step.done && "text-muted line-through")}>{step.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>
        </aside>
      </div>
    </>
  );
}
