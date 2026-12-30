"use client";
import clsx from "clsx";
import { CalendarCheck, Minus, Sprout, TrendingDown, TrendingUp, Trophy } from "lucide-react";
import { useMemo, useState } from "react";
import type { Habit, ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { getBestStreak, getCompletionRate, getPeriodStats, getWeekdayCompletion, getWeeklyCompletion } from "@/lib/selectors";
import { addDaysISO, orderedWeekdays, WEEKDAY_LONG, WEEKDAY_SHORT } from "@/lib/date";
import { RadarChart } from "@/components/charts/RadarChart";
import { CategoryBars } from "@/components/charts/CategoryBars";
import { MiniChart } from "@/components/charts/MiniChart";
import { Segmented } from "@/components/ui/Controls";

const pct = (v: number) => `${Math.round(v * 100)}%`;
const avg = (xs: (number | null)[]) => { const v = xs.filter((x): x is number => x !== null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };

type View = "line" | "bar" | "hex";

function Delta({ now, before, unit = "pts", scale = 100 }: { now: number | null; before: number | null; unit?: string; scale?: number }) {
  if (now === null || before === null) return <span className="text-[11px] font-semibold text-muted">no earlier data</span>;
  const d = Math.round((now - before) * scale);
  const tone = d > 0 ? "bg-mint/50 text-mint-deep" : d < 0 ? "bg-coral/30 text-coral-deep" : "bg-butter/50";
  return (
    <span className={clsx("inline-flex items-center gap-0.5 rounded-full px-1.5 text-[11px] font-bold tabular-nums", tone)}>
      {d > 0 ? <TrendingUp size={11} /> : d < 0 ? <TrendingDown size={11} /> : <Minus size={11} />}
      {d === 0 ? "same" : `${d > 0 ? "+" : ""}${d} ${unit}`}
    </span>
  );
}

function Stat({ value, label, children }: { value: React.ReactNode; label: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-line bg-paper px-3 py-2.5">
      <p className="font-display text-3xl font-extrabold leading-none tabular-nums">{value}</p>
      <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-muted">{label}</p>
      <div className="mt-1.5 min-h-[18px]">{children}</div>
    </div>
  );
}

/**
 * Page-level habit analytics: four headline numbers against the 30 days
 * before, a chart toggle (trend · weekdays · per-habit hexagon) and a few
 * plain-language findings.
 */
export function HabitInsights({ habits, today }: { habits: Habit[]; today: ISODate }) {
  const logs = useStore((s) => s.habitLogs);
  const weekStart = useStore((s) => s.settings.weekStartsOn);
  const [view, setView] = useState<View>("line");

  const data = useMemo(() => {
    const rates = habits.map((h) => ({ habit: h, rate: getCompletionRate(h, logs, today, 30) }));
    const weekly = getWeeklyCompletion(habits, logs, today, 12, weekStart);
    const weekday = getWeekdayCompletion(habits, logs, today, 56);
    const ranked = rates.filter((r) => r.rate !== null).sort((a, b) => b.rate! - a.rate!);
    const days = orderedWeekdays(weekStart);
    const known = days.filter((d) => weekday[d] !== null);
    const bestDay = known.length ? known.reduce((a, b) => (weekday[b]! > weekday[a]! ? b : a)) : undefined;
    const worstDay = known.length ? known.reduce((a, b) => (weekday[b]! < weekday[a]! ? b : a)) : undefined;
    const now = getPeriodStats(habits, logs, today, 30);
    const before = getPeriodStats(habits, logs, addDaysISO(today, -30), 30);
    const best = getBestStreak(habits, logs, today);
    return { rates, weekly, weekday, ranked, days, bestDay, worstDay, now, before, best, overall: avg(weekly.map((w) => w.value)) };
  }, [habits, logs, today, weekStart]);

  if (!data.ranked.length) return null;
  const top = data.ranked[0];
  const low = data.ranked.length > 1 ? data.ranked[data.ranked.length - 1] : undefined;
  const { now, before } = data;
  const options: { value: View; label: string }[] = [
    { value: "line", label: "Trend" },
    { value: "bar", label: "Weekdays" },
    { value: "hex", label: habits.length >= 3 ? "Hexagon" : "Per habit" },
  ];
  const caption =
    view === "line" ? (data.overall === null ? "Share of habit-days done each week, last 12 weeks" : `Share of habit-days done each week, last 12 weeks · average ${pct(data.overall)}`)
    : view === "bar" ? "Share of habit-days done by weekday, last 8 weeks"
    : "Share of scheduled days done per habit, last 30 days";

  const findings: { icon: React.ReactNode; text: React.ReactNode }[] = [
    { icon: <Trophy size={15} />, text: <><b>{top.habit.name}</b> is your most consistent habit at <b>{pct(top.rate!)}</b>.</> },
  ];
  if (low && low.rate! < top.rate!) findings.push({ icon: <Sprout size={15} />, text: <><b>{low.habit.name}</b> could use a little love: <b>{pct(low.rate!)}</b> of its days done.</> });
  if (data.bestDay !== undefined && data.worstDay !== undefined && data.bestDay !== data.worstDay)
    findings.push({ icon: <CalendarCheck size={15} />, text: <><b>{WEEKDAY_LONG[data.bestDay]}s</b> are your strongest day ({pct(data.weekday[data.bestDay]!)}); <b>{WEEKDAY_LONG[data.worstDay]}s</b> the hardest ({pct(data.weekday[data.worstDay]!)}).</> });
  if (now.rate !== null && before.rate !== null) {
    const d = Math.round((now.rate - before.rate) * 100);
    findings.push({ icon: d >= 0 ? <TrendingUp size={15} /> : <TrendingDown size={15} />, text: d === 0 ? <>Holding steady with the 30 days before.</> : <>{d > 0 ? "Up" : "Down"} <b>{Math.abs(d)} {Math.abs(d) === 1 ? "point" : "points"}</b> on the 30 days before{d > 0 ? ". Keep it rolling." : ". A small restart counts."}</> });
  }

  return (
    <section aria-labelledby="habit-insights" className="rounded-card border-2 border-line bg-card p-5 shadow-hard">
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="habit-insights" className="font-display text-2xl font-extrabold">Insights</h2>
        <p className="text-xs font-semibold text-muted">Last 30 days vs the 30 before</p>
      </header>
      <div className="mb-5 grid grid-cols-2 gap-2 lg:grid-cols-4">
        <Stat value={now.rate === null ? "–" : pct(now.rate)} label="Completion"><Delta now={now.rate} before={before.rate} /></Stat>
        <Stat value={now.done} label="Check-ins"><Delta now={now.done} before={before.due ? before.done : null} unit="" scale={1} /></Stat>
        <Stat value={now.perfect} label="Perfect days"><Delta now={now.perfect} before={before.due ? before.perfect : null} unit="" scale={1} /></Stat>
        <Stat value={data.best.streak} label="Best live streak">{data.best.habit && data.best.streak > 0 && <span className="block truncate text-[11px] font-semibold text-muted">{data.best.habit.name}</span>}</Stat>
      </div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-muted">{caption}</p>
        <Segmented size="sm" label="Chart" value={view} onChange={setView} options={options} />
      </div>
      <div className="mx-auto max-w-2xl">
        {view === "line" && (
          <MiniChart data={data.weekly} kind="line" color="sage" height={170} target={1} format={(v) => `${pct(v)} of habit-days done`} label="Habit completion per week, last 12 weeks" />
        )}
        {view === "bar" && (
          <CategoryBars height={170} color="sky" showValues highlight={data.bestDay === undefined ? undefined : data.days.indexOf(data.bestDay)} label="Habit completion by weekday, last 8 weeks"
            bars={data.days.map((d) => ({ label: WEEKDAY_SHORT[d], value: data.weekday[d], title: `${WEEKDAY_LONG[d]}: ${data.weekday[d] === null ? "nothing due" : pct(data.weekday[d]!)}` }))} />
        )}
        {view === "hex" && (habits.length >= 3 ? (
          <div className="mx-auto max-w-md">
            <RadarChart color="sage" label="Share of scheduled days done per habit, last 30 days"
              axes={data.rates.map((r) => ({ label: r.habit.name, value: r.rate, color: r.habit.color }))} />
          </div>
        ) : (
          <CategoryBars height={170} showValues label="Share of scheduled days done per habit, last 30 days"
            bars={data.rates.map((r) => ({ label: r.habit.name, value: r.rate, color: r.habit.color }))} />
        ))}
      </div>
      <h3 className="mb-2 mt-5 text-[11px] font-bold uppercase tracking-wider text-muted">What stands out</h3>
      <ul className="grid gap-2 md:grid-cols-2">
        {findings.map((f, i) => (
          <li key={i} className="flex items-start gap-2.5 rounded-2xl bg-paper px-3 py-2 text-sm leading-snug">
            <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-line bg-butter on-pastel">{f.icon}</span>
            <span>{f.text}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">Scheduled days only. A day off is never a miss.</p>
    </section>
  );
}
