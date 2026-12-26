import clsx from "clsx";
import { format } from "date-fns";
import type { ColorKey, ISODate, Weekday } from "@/lib/types";
import { addDaysISO, fromISO, weekStartISO } from "@/lib/date";
import { cssColor } from "@/lib/theme/colors";

/** GitHub-style weeks × weekdays grid. `intensity` returns 0–1 or null (no data). */
export function CalendarHeatmap({ end, weeks, weekStartsOn, color, intensity, label, cell = 14 }: { end: ISODate; weeks: number; weekStartsOn: Weekday; color: ColorKey; intensity: (d: ISODate) => number | null; label: string; cell?: number }) {
  const first = addDaysISO(weekStartISO(end, weekStartsOn), -7 * (weeks - 1));
  return (
    <div className="flex gap-[3px] overflow-x-auto" role="img" aria-label={label}>
      {Array.from({ length: weeks }, (_, w) => (
        <div key={w} className="flex flex-col gap-[3px]">
          {Array.from({ length: 7 }, (_, d) => {
            const day = addDaysISO(first, w * 7 + d);
            const v = day > end ? undefined : intensity(day);
            return (
              <span
                key={d}
                title={day > end ? undefined : `${format(fromISO(day), "EEE MMM d")}${v === null || v === undefined ? "" : ` · ${Math.round(v * 100)}%`}`}
                className={clsx("rounded-[4px] border-[1.5px]", day > end ? "border-transparent" : "border-line")}
                style={{ width: cell, height: cell, background: v === undefined ? "transparent" : v === null || v === 0 ? "rgb(var(--paper))" : cssColor(color, v > 0.75, 0.3 + v * 0.7) }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
