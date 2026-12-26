"use client";
import clsx from "clsx";
import Link from "next/link";
import { format, getDaysInMonth } from "date-fns";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { useUI } from "@/store/ui";
import { fromISO, orderedWeekdays, toISO, weekdayOf, WEEKDAY_SHORT } from "@/lib/date";
import { getActivityLevel } from "@/lib/selectors";
import { DashCard } from "./DashCard";

const SHADES = ["bg-paper", "bg-sage/30", "bg-sage/55", "bg-sage", "bg-sage-deep"];

/** Mini month calendar shaded by activity (5 levels). */
export function HeatmapCard({ date, today }: { date: ISODate; today: ISODate }) {
  const s = useStore();
  const setSelected = useUI((u) => u.setSelectedDate);
  const d = fromISO(date);
  const first = new Date(d.getFullYear(), d.getMonth(), 1);
  const days = Array.from({ length: getDaysInMonth(d) }, (_, i) => toISO(new Date(d.getFullYear(), d.getMonth(), i + 1)));
  const order = orderedWeekdays(s.settings.weekStartsOn);
  const lead = order.indexOf(weekdayOf(toISO(first)));
  const levels = days.map((iso) => (iso > today ? -1 : getActivityLevel(s, iso)));
  const active = levels.filter((l) => l > 0).length;

  return (
    <DashCard id="heatmap" title={format(d, "MMMM")} action={<Link href="/pixels" className="text-sm font-bold underline underline-offset-2">Year ↗</Link>}>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-muted">
        {order.map((w) => <span key={w}>{WEEKDAY_SHORT[w][0]}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`l${i}`} />)}
        {days.map((iso, i) => (
          <button key={iso} type="button" onClick={() => setSelected(iso === today ? null : iso)} aria-label={`${format(fromISO(iso), "MMM d")}: activity level ${Math.max(0, levels[i])} of 4`}
            className={clsx("aspect-square rounded-[6px] border-[1.5px] text-[10px] font-bold", levels[i] < 0 ? "border-line/25 bg-transparent text-muted/60" : clsx("border-line", SHADES[levels[i]], levels[i] >= 3 ? "on-pastel" : "text-ink"), iso === today && "ring-2 ring-line ring-offset-1 ring-offset-card", iso === date && iso !== today && "outline outline-2 outline-coral-deep")}>
            {i + 1}
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs font-semibold">
        <span>{active} active days</span>
        <span className="flex items-center gap-1 text-muted">Less {SHADES.map((c) => <span key={c} className={clsx("h-3 w-3 rounded-[3px] border border-line", c)} />)} More</span>
      </div>
    </DashCard>
  );
}
