"use client";
import { useMemo, useState } from "react";
import type { ISODate, Tracker } from "@/lib/types";
import { useStore } from "@/store";
import { addDaysISO } from "@/lib/date";
import { formatTrackerValue, getTrackerStats, isTargetHit, monthLabel, trackerProgress } from "@/lib/selectors";
import { MiniChart } from "@/components/charts/MiniChart";
import { CalendarHeatmap } from "@/components/charts/CalendarHeatmap";
import { Segmented } from "@/components/ui/Controls";
import { BG } from "@/lib/theme/colors";

/** Line/bar history, a heatmap and monthly averages for one tracker. */
export function TrackerHistory({ tracker, today }: { tracker: Tracker; today: ISODate }) {
  const entries = useStore((s) => s.trackerEntries);
  const weekStart = useStore((s) => s.settings.weekStartsOn);
  const [kind, setKind] = useState<"line" | "bar">(tracker.type === "count" || tracker.type === "boolean" ? "bar" : "line");
  const [days, setDays] = useState<"30" | "90" | "365">("30");
  const stats = useMemo(() => getTrackerStats(tracker, entries, addDaysISO(today, -Number(days) + 1), today), [tracker, entries, today, days]);
  const year = useMemo(() => getTrackerStats(tracker, entries, addDaysISO(today, -364), today), [tracker, entries, today]);
  const asNumber: Tracker = { ...tracker, type: tracker.type === "tags" || tracker.type === "boolean" ? "count" : tracker.type };
  const fmt = (n: number) =>
    tracker.type === "time"
      ? `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(Math.round(n % 60)).padStart(2, "0")}`
      : formatTrackerValue(asNumber, Math.round(n * 10) / 10);
  const months = Object.entries(year.monthlyAverage).slice(-6);
  const maxMonth = Math.max(1, ...months.map(([, v]) => v));
  const log = entries[tracker.id] ?? {};

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented<"line" | "bar"> size="sm" label="Chart type" value={kind} onChange={setKind} options={[{ value: "line", label: "Line" }, { value: "bar", label: "Bars" }]} />
        <Segmented<"30" | "90" | "365"> size="sm" label="Range" value={days} onChange={setDays} options={[{ value: "30", label: "30d" }, { value: "90", label: "90d" }, { value: "365", label: "1y" }]} />
      </div>
      <MiniChart data={stats.series} kind={kind} color={tracker.color} target={tracker.type === "time" ? undefined : tracker.target} format={fmt} label={`${tracker.name} history`} />
      <dl className="grid grid-cols-3 gap-2 text-center">
        {[["Average", stats.average === null ? "—" : fmt(stats.average)], ["Logged", `${stats.count} days`], ["On target", `${stats.targetHitDays} days`]].map(([k, v]) => (
          <div key={k} className="rounded-xl border-2 border-line bg-paper p-2">
            <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">{k}</dt>
            <dd className="font-display text-lg font-extrabold">{v}</dd>
          </div>
        ))}
      </dl>
      <div>
        <span className="label">Last 20 weeks</span>
        <CalendarHeatmap
          end={today}
          weeks={20}
          weekStartsOn={weekStart}
          color={tracker.color}
          label={`${tracker.name} heatmap`}
          intensity={(d) => (log[d] === undefined ? null : isTargetHit(tracker, log[d]) ? 1 : Math.max(0.15, trackerProgress(tracker, log[d])))}
        />
      </div>
      {months.length > 0 && tracker.type !== "text" && (
        <div>
          <span className="label">Monthly average</span>
          <div className="flex h-24 items-end gap-2">
            {months.map(([m, v]) => (
              <div key={m} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[11px] font-bold">{fmt(v)}</span>
                <div className={`w-full rounded-t-lg border-2 border-line ${BG[tracker.color]}`} style={{ height: `${Math.max(6, (v / maxMonth) * 56)}px` }} />
                <span className="text-[11px] font-semibold text-muted">{monthLabel(m)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
