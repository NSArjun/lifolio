"use client";
import clsx from "clsx";
import Link from "next/link";
import { memo } from "react";
import type { ColorKey, ISODate, Weekday } from "@/lib/types";
import { orderedWeekdays, WEEKDAY_SHORT } from "@/lib/date";
import { BG } from "@/lib/theme/colors";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n: number) => String(n).padStart(2, "0");

/** One small month: days with plans get a dot, labelled dates get a pastel disc. */
export const MiniMonth = memo(function MiniMonth({ year, month, weekStart, today, dots, labels }: {
  year: number; month: number; weekStart: Weekday; today: ISODate;
  dots: Record<ISODate, number>; labels: Record<ISODate, { color: ColorKey; label: string }>;
}) {
  const first = new Date(year, month, 1).getDay();
  const lead = (first - weekStart + 7) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const base = `${year}-${pad(month + 1)}`;

  return (
    <section className="rounded-card border-2 border-line bg-card p-3.5 shadow-hard" aria-label={MONTHS[month]}>
      <Link href={`/planner?view=month&date=${base}-01`} className="mb-2 block font-display text-lg font-extrabold hover:underline">{MONTHS[month]}</Link>
      <div className="grid grid-cols-7 gap-y-0.5 text-center">
        {orderedWeekdays(weekStart).map((w) => <span key={w} className="text-[10px] font-bold text-muted">{WEEKDAY_SHORT[w][0]}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`l${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const d = `${base}-${pad(i + 1)}`;
          const l = labels[d];
          const n = dots[d] ?? 0;
          return (
            <Link key={d} href={`/planner?view=day&date=${d}`} title={l?.label}
              aria-label={`${MONTHS[month]} ${i + 1}${l ? `, ${l.label}` : ""}${n ? `, ${n} plans` : ""}`}
              className={clsx("relative mx-auto grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold tabular-nums hover:bg-butter/50",
                l && clsx(BG[l.color], "border-[1.5px] border-line on-pastel"), d === today && "ring-2 ring-line ring-offset-1 ring-offset-card")}>
              {i + 1}
              {n > 0 && <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-ink" />}
            </Link>
          );
        })}
      </div>
    </section>
  );
});
