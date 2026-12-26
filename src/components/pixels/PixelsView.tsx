"use client";
import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { useToday } from "@/lib/hooks/useNow";
import { getBestStreak, isNumericTracker, pixelFor, pixelStats, RAMP_STEPS, trackerRange, type PixelInput, type PixelMetric } from "@/lib/selectors";
import { BG, cssColor } from "@/lib/theme/colors";
import { PageHeader } from "@/components/shell/PageHeader";
import { Button } from "@/components/ui/Button";
import { PixelGrid } from "./PixelGrid";
import { DaySheet } from "./DaySheet";

const key = (m: PixelMetric) => (m.kind === "tracker" ? `t:${m.id}` : m.kind);
const parse = (k: string): PixelMetric => (k.startsWith("t:") ? { kind: "tracker", id: k.slice(2) } : ({ kind: k } as PixelMetric));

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
  const tracker = metric.kind === "tracker" ? s.trackers.find((t) => t.id === metric.id) : undefined;
  const range = tracker ? trackerRange(tracker, s.trackerEntries[tracker.id]) : undefined;
  const mood = metric.kind === "mood";
  const buckets = mood ? s.moodScale.levels.length : RAMP_STEPS;
  const stats = useMemo(() => pixelStats(input, metric, year, buckets), [input, metricKey, year, buckets]); // eslint-disable-line react-hooks/exhaustive-deps
  const best = getBestStreak(s.habits, s.habitLogs, today);
  const topBucket = stats.distribution.indexOf(Math.max(...stats.distribution));
  const legendColor = (i: number) => (mood ? undefined : cssColor(tracker?.color ?? (metric.kind === "energy" ? "butter" : "mint"), i === RAMP_STEPS - 1, 0.18 + ((i + 0.5) / RAMP_STEPS) * 0.82));

  const options = [
    { k: "mood", label: "Mood" }, { k: "energy", label: "Energy" }, { k: "habits", label: "Habits %" },
    ...trackers.map((t) => ({ k: `t:${t.id}`, label: t.name })),
  ];

  return (
    <>
      <PageHeader title="Year in Pixels" subtitle="One little square a day. Watch the year colour itself in.">
        <Button variant="paper" size="sm" aria-label="Previous year" onClick={() => setYear(year - 1)}><ChevronLeft size={18} /></Button>
        <span className="font-display text-2xl font-extrabold tabular-nums">{year}</span>
        <Button variant="paper" size="sm" aria-label="Next year" onClick={() => setYear(year + 1)}><ChevronRight size={18} /></Button>
      </PageHeader>
      <div className="mb-5 flex flex-wrap gap-2" role="radiogroup" aria-label="Colour by">
        {options.map((o) => (
          <button key={o.k} type="button" role="radio" aria-checked={metricKey === o.k} onClick={() => setMetricKey(o.k)}
            className={clsx("pill text-sm", metricKey === o.k ? "bg-ink text-cream" : "bg-paper")}>{o.label}</button>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <PixelGrid year={year} today={today} mood={mood} onOpen={setOpen}
          cell={(d) => {
            const log = s.dayLogs[d];
            const m = log?.mood !== undefined ? s.moodScale.levels[log.mood] : undefined;
            const extra = [metric.kind !== "mood" && m ? `Mood: ${m.label}` : "", metric.kind !== "energy" && log?.energy !== undefined ? `Energy ${log.energy}` : ""].filter(Boolean).join(" · ");
            return { iso: d, pixel: pixelFor(input, metric, d, range), note: log?.note?.split("\n")[0], extra };
          }} />
        <aside className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border-2 border-line bg-sky p-3 on-pastel shadow-hard-sm">
              <p className="font-display text-3xl font-extrabold tabular-nums">{stats.logged}</p><p className="text-xs font-bold">days logged</p>
            </div>
            <div className="rounded-2xl border-2 border-line bg-bubblegum p-3 on-pastel shadow-hard-sm">
              <p className="font-display text-3xl font-extrabold tabular-nums">{stats.longestRun}</p><p className="text-xs font-bold">days in a row, best run</p>
            </div>
          </div>
          {mood && stats.logged > 0 && (
            <p className="rounded-2xl border-2 border-line bg-card p-3 text-sm shadow-hard-sm">
              Most common mood: <span className={clsx("ml-1 rounded-full border-2 border-line px-2 font-bold on-pastel", BG[s.moodScale.levels[topBucket].color])}>{s.moodScale.levels[topBucket].label}</span>
            </p>
          )}
          {best.habit && best.streak > 0 && (
            <p className="rounded-2xl border-2 border-line bg-card p-3 text-sm shadow-hard-sm">Longest habit streak right now: <b>{best.habit.name}</b>, {best.streak} days</p>
          )}
          <div className="rounded-2xl border-2 border-line bg-card p-3 shadow-hard-sm">
            <p className="label mb-2">Distribution</p>
            <div className="flex h-6 overflow-hidden rounded-full border-2 border-line bg-paper" role="img" aria-label="Distribution of logged days">
              {stats.distribution.map((n, i) => n > 0 && (
                <span key={i} className={clsx("h-full border-r-2 border-line last:border-r-0", mood && BG[s.moodScale.levels[i].color])} style={{ width: `${(n / stats.logged) * 100}%`, background: legendColor(i) }} />
              ))}
            </div>
            <ul className="mt-3 space-y-1">
              {stats.distribution.map((n, i) => (
                <li key={i} className="flex items-center gap-2 text-xs font-semibold">
                  <span className={clsx("h-3.5 w-3.5 rounded border-[1.5px] border-line", mood && BG[s.moodScale.levels[i].color])} style={{ background: legendColor(i) }} />
                  <span className="flex-1">{mood ? s.moodScale.levels[i].label : ["Lowest", "Low", "Middle", "High", "Highest"][i]}</span>
                  <span className="tabular-nums text-muted">{n}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
      <DaySheet date={open} onClose={() => setOpen(null)} />
    </>
  );
}
