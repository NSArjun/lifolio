"use client";
import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import type { ColorKey, ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { useToday } from "@/lib/hooks/useNow";
import { isNumericTracker, pixelFor, pixelInsights, pixelStats, RAMP_STEPS, trackerRange, type PixelInput, type PixelMetric } from "@/lib/selectors";
import { MONTH_SHORT, WEEKDAY_LONG, WEEKDAY_SHORT, orderedWeekdays } from "@/lib/date";
import { BG, cssColor } from "@/lib/theme/colors";
import { PageHeader } from "@/components/shell/PageHeader";
import { Button } from "@/components/ui/Button";
import { CategoryBars } from "@/components/charts/CategoryBars";
import { PixelGrid } from "./PixelGrid";
import { DaySheet } from "./DaySheet";

const MONTH_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const parse = (k: string): PixelMetric =>
  k.startsWith("t:") ? { kind: "tracker", id: k.slice(2) } : k.startsWith("h:") ? { kind: "habit", id: k.slice(2) } : ({ kind: k } as PixelMetric);
const pct = (v: number) => `${Math.round(v * 100)}%`;
const maxIndex = (xs: (number | null)[]) => xs.reduce<number | undefined>((b, v, i) => (v !== null && v > 0 && (b === undefined || v > xs[b]!) ? i : b), undefined);

function Tile({ value, label, tone }: { value: React.ReactNode; label: string; tone: string }) {
  return (
    <div className={clsx("rounded-2xl border-2 border-line p-3 shadow-hard-sm", tone)}>
      <p className="font-display text-3xl font-extrabold tabular-nums leading-none">{value}</p>
      <p className="mt-1 text-xs font-bold">{label}</p>
    </div>
  );
}

export function PixelsView() {
  const today = useToday();
  const s = useStore();
  const focusYear = s.settings.focusYear;
  const [year, setYear] = useState(Math.min(Number(today.slice(0, 4)), focusYear));
  const [metricKey, setMetricKey] = useState("mood");
  const [open, setOpen] = useState<ISODate | null>(null);
  const metric = parse(metricKey);
  const input: PixelInput = s;
  const trackers = s.trackers.filter((t) => !t.archived && isNumericTracker(t));
  const habits = s.habits.filter((h) => !h.archived).sort((a, b) => a.order - b.order);
  const tracker = metric.kind === "tracker" ? s.trackers.find((t) => t.id === metric.id) : undefined;
  const habit = metric.kind === "habit" ? s.habits.find((h) => h.id === metric.id) : undefined;
  const range = tracker ? trackerRange(tracker, s.trackerEntries[tracker.id]) : undefined;
  const mood = metric.kind === "mood";
  const buckets = mood ? s.moodScale.levels.length : RAMP_STEPS;
  const yearEnd = `${year}-12-31` < today ? `${year}-12-31` : today;
  /* eslint-disable react-hooks/exhaustive-deps -- `input` is the whole store; these depend on the metric, year and data */
  const stats = useMemo(() => pixelStats(input, metric, year, buckets), [input, metricKey, year, buckets]);
  const ins = useMemo(() => pixelInsights(input, metric, year, yearEnd), [input, metricKey, year, yearEnd]);
  /* eslint-enable react-hooks/exhaustive-deps */
  const topBucket = stats.distribution.indexOf(Math.max(...stats.distribution));
  const color: ColorKey = tracker?.color ?? habit?.color ?? (metric.kind === "energy" ? "butter" : metric.kind === "tasks" ? "sky" : "mint");
  const legendColor = (i: number) => (mood ? undefined : cssColor(color, i === RAMP_STEPS - 1, 0.18 + ((i + 0.5) / RAMP_STEPS) * 0.82));
  const total = ins.mode === "total";
  const unit = metric.kind === "tasks" ? "tasks" : "days done";

  // Bars are drawn relative to the busiest month / weekday; titles carry the real numbers.
  const scaleBars = (xs: (number | null)[]) => { const m = Math.max(0, ...xs.map((x) => x ?? 0)); return xs.map((x) => (x === null ? null : total ? (m ? x / m : 0) : x)); };
  const show = (v: number) => (total ? `${Math.round(v * 10) / 10} ${unit}` : mood ? s.moodScale.levels[Math.round(v * (buckets - 1))].label : pct(v));
  const monthVals = ins.months.map((m) => m.value);
  const bestMonth = maxIndex(monthVals);
  const days = orderedWeekdays(s.settings.weekStartsOn);
  const dayVals = days.map((d) => ins.weekdays[d]);
  const bestDay = maxIndex(dayVals);
  const trend = ins.recent !== null && ins.previous !== null ? ins.recent - ins.previous : null;
  const avgLabel = ins.average === null ? "—" : total ? String(ins.total) : show(ins.average);

  const groups: { title: string; items: { k: string; label: string; color?: ColorKey }[] }[] = [
    { title: "Your day", items: [{ k: "mood", label: "Mood" }, { k: "energy", label: "Energy" }, { k: "tasks", label: "Tasks done" }, { k: "habits", label: "All habits %" }] },
    { title: "Habits", items: habits.map((h) => ({ k: `h:${h.id}`, label: h.name, color: h.color })) },
    { title: "Trackers", items: trackers.map((t) => ({ k: `t:${t.id}`, label: t.name, color: t.color })) },
  ];

  return (
    <>
      <PageHeader title="Year in Pixels" subtitle="One little square a day. Watch the year colour itself in.">
        <Button variant="paper" size="sm" aria-label="Previous year" onClick={() => setYear(year - 1)}><ChevronLeft size={18} /></Button>
        <span className="font-display text-2xl font-extrabold tabular-nums">{year}</span>
        <Button variant="paper" size="sm" aria-label="Next year" onClick={() => setYear(year + 1)}><ChevronRight size={18} /></Button>
      </PageHeader>
      <div className="mb-5 space-y-2" role="radiogroup" aria-label="Colour by">
        {groups.filter((g) => g.items.length).map((g) => (
          <div key={g.title} className="flex flex-wrap items-center gap-2">
            <span className="w-16 shrink-0 text-[11px] font-bold uppercase tracking-wider text-muted">{g.title}</span>
            {g.items.map((o) => (
              <button key={o.k} type="button" role="radio" aria-checked={metricKey === o.k} onClick={() => setMetricKey(o.k)}
                className={clsx("pill text-sm", metricKey === o.k ? "bg-ink text-cream" : "bg-paper")}>
                {o.color && <span className={clsx("h-2.5 w-2.5 rounded-full border-[1.5px] border-line", BG[o.color])} aria-hidden />}
                {o.label}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <PixelGrid year={year} today={today} mood={mood} onOpen={setOpen}
          cell={(d) => {
            const log = s.dayLogs[d];
            const m = log?.mood !== undefined ? s.moodScale.levels[log.mood] : undefined;
            const extra = [metric.kind !== "mood" && m ? `Mood: ${m.label}` : "", metric.kind !== "energy" && log?.energy !== undefined ? `Energy ${log.energy}` : ""].filter(Boolean).join(" · ");
            return { iso: d, pixel: pixelFor(input, metric, d, range), note: log?.note?.split("\n")[0], extra };
          }} />
        <aside className="space-y-4" aria-label="Insights">
          <div className="grid grid-cols-3 gap-2">
            <Tile tone="bg-sky on-pastel" value={stats.logged} label={total ? "active days" : "days logged"} />
            <Tile tone="bg-bubblegum on-pastel" value={stats.longestRun} label="best run" />
            <Tile tone={clsx(BG[color], "on-pastel")} value={<span className={clsx(!total && ins.average !== null && "text-xl")}>{avgLabel}</span>} label={total ? (metric.kind === "tasks" ? "tasks done" : "days done") : "average"} />
          </div>
          {stats.logged > 0 ? (
            <>
              <ul className="space-y-1.5 rounded-2xl border-2 border-line bg-card p-3 text-sm shadow-hard-sm">
                <li className="flex justify-between gap-2"><span className="text-muted">Coverage</span><b>{ins.elapsed ? pct(stats.logged / ins.elapsed) : "—"} of days so far</b></li>
                {bestMonth !== undefined && <li className="flex justify-between gap-2"><span className="text-muted">Best month</span><b>{MONTH_LONG[bestMonth]} · {show(monthVals[bestMonth]!)}</b></li>}
                {bestDay !== undefined && <li className="flex justify-between gap-2"><span className="text-muted">Strongest day</span><b>{WEEKDAY_LONG[days[bestDay]]}s</b></li>}
                {mood && <li className="flex justify-between gap-2"><span className="text-muted">Most common</span><span className={clsx("rounded-full border-2 border-line px-2 font-bold on-pastel", BG[s.moodScale.levels[topBucket].color])}>{s.moodScale.levels[topBucket].label}</span></li>}
                {trend !== null && (
                  <li className="flex justify-between gap-2"><span className="text-muted">Last 30 days</span>
                    <b className={clsx(Math.abs(trend) >= 0.01 && (trend > 0 ? "text-sage-deep" : "text-coral-deep"))}>
                      {Math.abs(trend) < 0.01 ? "steady" : total ? `${trend > 0 ? "+" : "−"}${Math.abs(Math.round(trend * 300) / 10)} ${unit}` : `${trend > 0 ? "up" : "down"} ${Math.round(Math.abs(trend) * 100)} pts`}
                      <span className="font-semibold text-muted"> vs the 30 before</span>
                    </b>
                  </li>
                )}
              </ul>
              <div className="rounded-2xl border-2 border-line bg-card p-3 shadow-hard-sm">
                <p className="label mb-2">{total ? "Per month" : "Monthly average"}</p>
                <CategoryBars color={color} height={96} highlight={bestMonth} label={`${total ? "Total" : "Average"} per month, ${year}`}
                  bars={MONTH_SHORT.map((mo, i) => ({ label: mo[0], value: scaleBars(monthVals)[i], title: `${MONTH_LONG[i]}: ${monthVals[i] === null ? "nothing logged" : show(monthVals[i]!)}` }))} />
              </div>
              <div className="rounded-2xl border-2 border-line bg-card p-3 shadow-hard-sm">
                <p className="label mb-2">{total ? "By weekday" : "Weekday average"}</p>
                <CategoryBars color={color} height={72} highlight={bestDay} label={`By weekday, ${year}`}
                  bars={days.map((d, i) => ({ label: WEEKDAY_SHORT[d], value: scaleBars(dayVals)[i], title: `${WEEKDAY_LONG[d]}: ${dayVals[i] === null ? "nothing logged" : show(dayVals[i]!)}` }))} />
              </div>
              {!(habit && habit.target.type === "check") && <div className="rounded-2xl border-2 border-line bg-card p-3 shadow-hard-sm">
                <p className="label mb-2">Distribution</p>
                <div className="flex h-6 overflow-hidden rounded-full border-2 border-line bg-paper" role="img" aria-label="Distribution of logged days">
                  {stats.distribution.map((n, i) => n > 0 && (
                    <span key={i} className={clsx("h-full border-r-2 border-line last:border-r-0", mood && BG[s.moodScale.levels[i].color])} style={{ width: `${(n / stats.logged) * 100}%`, background: legendColor(i) }} />
                  ))}
                </div>
                <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1">
                  {stats.distribution.map((n, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs font-semibold">
                      <span className={clsx("h-3.5 w-3.5 rounded border-[1.5px] border-line", mood && BG[s.moodScale.levels[i].color])} style={{ background: legendColor(i) }} />
                      <span className="flex-1">{mood ? s.moodScale.levels[i].label : ["Lowest", "Low", "Middle", "High", "Highest"][i]}</span>
                      <span className="tabular-nums text-muted">{n}</span>
                    </li>
                  ))}
                </ul>
              </div>}
            </>
          ) : (
            <p className="rounded-2xl border-2 border-dashed border-line bg-card p-4 text-hand text-xl text-muted">Nothing logged for this in {year} yet. Fill in a day and the insights appear here.</p>
          )}
        </aside>
      </div>
      <DaySheet date={open} onClose={() => setOpen(null)} />
    </>
  );
}
