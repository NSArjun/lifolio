"use client";
import clsx from "clsx";
import Link from "next/link";
import { memo } from "react";
import type { ColorKey, ISODate, Weekday } from "@/lib/types";
import { orderedWeekdays, WEEKDAY_SHORT } from "@/lib/date";
import { BG_SOFT } from "@/lib/theme/colors";

export type MiniLabel = { color: ColorKey; label: string; kind: "holiday" | "festival" | "special" };

/** Light tints so holidays read at a glance without taking over the month. */
const TINT: Record<MiniLabel["kind"], string> = {
  holiday: "bg-coral/30 text-coral-deep font-extrabold",
  festival: "bg-butter/40 ring-1 ring-inset ring-butter-deep/45",
  special: "ring-1 ring-inset ring-line/30",
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n: number) => String(n).padStart(2, "0");

/** One small month: days with plans get a dot, labelled dates get a soft tint. */
export const MiniMonth = memo(function MiniMonth({ year, month, weekStart, today, dots, labels, weekends = false }: {
  year: number; month: number; weekStart: Weekday; today: ISODate;
  dots: Record<ISODate, number>; labels: Record<ISODate, MiniLabel>;
  /** Tint Saturdays and Sundays as days off. */
  weekends?: boolean;
}) {
  const first = new Date(year, month, 1).getDay();
  const lead = (first - weekStart + 7) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const base = `${year}-${pad(month + 1)}`;

  return (
    <section className="rounded-card border-2 border-line bg-card p-3.5 shadow-hard" aria-label={MONTHS[month]}>
      <Link href={`/planner?view=month&date=${base}-01`} className="mb-2 block font-display text-lg font-extrabold hover:underline">{MONTHS[month]}</Link>
      <div className="grid grid-cols-7 gap-y-0.5 text-center">
        {orderedWeekdays(weekStart).map((w) => <span key={w} className={clsx("text-[10px] font-bold", weekends && (w === 0 || w === 6) ? "text-coral-deep" : "text-muted")}>{WEEKDAY_SHORT[w][0]}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`l${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const d = `${base}-${pad(i + 1)}`;
          const l = labels[d];
          const n = dots[d] ?? 0;
          const dow = (first + i) % 7;
          const off = weekends && (dow === 0 || dow === 6);
          return (
            <Link key={d} href={`/planner?view=day&date=${d}`} title={l?.label}
              aria-label={`${MONTHS[month]} ${i + 1}${off ? ", weekend" : ""}${l ? `, ${l.label}` : ""}${n ? `, ${n} plans` : ""}`}
              className={clsx("relative mx-auto grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold tabular-nums hover:bg-butter/50",
                l ? clsx(TINT[l.kind], l.kind === "special" && BG_SOFT[l.color]) : off && "bg-coral/[0.08] text-coral-deep", d === today && "ring-2 ring-line ring-offset-1 ring-offset-card")}>
              {i + 1}
              {n > 0 && <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-ink" />}
            </Link>
          );
        })}
      </div>
    </section>
  );
});
