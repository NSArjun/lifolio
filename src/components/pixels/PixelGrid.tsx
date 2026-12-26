"use client";
import clsx from "clsx";
import { format } from "date-fns";
import { useState } from "react";
import type { ISODate } from "@/lib/types";
import { fromISO, MONTH_SHORT } from "@/lib/date";
import type { Pixel } from "@/lib/selectors";
import { BG, cssColor } from "@/lib/theme/colors";

export interface GridDay { iso: ISODate; pixel: Pixel | null; note?: string; extra?: string }

const daysIn = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
export const iso = (y: number, m: number, d: number): ISODate => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/** 12 columns × 31 rows; hover shows the day, click opens it. */
export function PixelGrid({ year, today, cell, mood, onOpen }: { year: number; today: ISODate; cell: (iso: ISODate) => GridDay; mood: boolean; onOpen: (d: ISODate) => void }) {
  const [hover, setHover] = useState<{ day: GridDay; x: number; y: number } | null>(null);

  return (
    <div className="relative overflow-x-auto rounded-card border-2 border-line bg-card p-4 shadow-hard no-scrollbar md:p-5" onMouseLeave={() => setHover(null)}>
      <div className="relative min-w-[30rem]">
      <div className="grid gap-[3px]" style={{ gridTemplateColumns: "1.75rem repeat(12, minmax(0, 1fr))" }} role="grid" aria-label={`Year in pixels, ${year}`}>
        <span />
        {MONTH_SHORT.map((m) => <span key={m} className="pb-1 text-center text-[11px] font-bold uppercase tracking-wider text-muted">{m}</span>)}
        {Array.from({ length: 31 }, (_, r) => (
          <div key={r} role="row" className="contents">
            <span className="pr-1 text-right text-[10px] font-bold leading-[1.4rem] text-muted tabular-nums">{r + 1}</span>
            {Array.from({ length: 12 }, (_, m) => {
              if (r + 1 > daysIn(year, m)) return <span key={m} />;
              const d = iso(year, m, r + 1);
              const day = cell(d);
              const p = day.pixel;
              return (
                <button key={m} type="button" role="gridcell" onClick={() => onOpen(d)}
                  onMouseEnter={(e) => { const b = e.currentTarget.getBoundingClientRect(); const host = e.currentTarget.closest("[role=grid]")!.getBoundingClientRect(); setHover({ day, x: b.left - host.left + b.width / 2, y: b.top - host.top }); }}
                  onFocus={(e) => { const b = e.currentTarget.getBoundingClientRect(); const host = e.currentTarget.closest("[role=grid]")!.getBoundingClientRect(); setHover({ day, x: b.left - host.left + b.width / 2, y: b.top - host.top }); }}
                  aria-label={`${format(fromISO(d), "MMMM d")}: ${p ? p.label : "nothing logged"}`}
                  className={clsx("h-[1.4rem] rounded-[5px] border-[1.5px] transition-transform hover:z-10 hover:scale-125",
                    p ? "border-line" : "border-line/20 bg-paper", p && mood && BG[p.color], d === today && "ring-2 ring-line ring-offset-1 ring-offset-card")}
                  style={p && !mood ? { background: cssColor(p.color, p.level > 0.8, 0.18 + p.level * 0.82) } : undefined} />
              );
            })}
          </div>
        ))}
      </div>
      {hover && (
        <div role="tooltip" className={clsx("pointer-events-none absolute z-20 w-56 -translate-x-1/2 rounded-xl border-2 border-line bg-paper px-3 py-2 text-xs shadow-hard-sm", hover.y > 90 ? "-translate-y-full" : "translate-y-8")}
          style={{ left: Math.max(112, hover.x), top: hover.y - 6 }}>
          <p className="font-bold">{format(fromISO(hover.day.iso), "EEEE, MMMM d")}</p>
          <p className="font-semibold">{hover.day.pixel ? hover.day.pixel.label : "Nothing logged"}</p>
          {hover.day.extra && <p className="text-muted">{hover.day.extra}</p>}
          {hover.day.note && <p className="mt-1 truncate font-hand text-base">{hover.day.note}</p>}
        </div>
      )}
      </div>
    </div>
  );
}
