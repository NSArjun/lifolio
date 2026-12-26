"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import type { ColorKey, ISODate } from "@/lib/types";
import { cssColor, LINE } from "@/lib/theme/colors";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { dur, EASE, pl } from "@/lib/motion";
import { format } from "date-fns";
import { fromISO } from "@/lib/date";

export interface Point { date: ISODate; value: number | null }

interface Props {
  data: Point[];
  kind: "line" | "bar";
  color: ColorKey;
  target?: number;
  height?: number;
  format?: (n: number) => string;
  label: string;
}

/** Hand-drawn style line/bar chart: ink axes, pastel marks, hover readout. */
export function MiniChart({ data, kind, color, target, height = 140, format: fmt = String, label }: Props) {
  const level = useAnimationLevel();
  const [hover, setHover] = useState<number | null>(null);
  const W = 600, H = height, P = { l: 8, r: 8, t: 12, b: 20 };
  const vals = data.map((d) => d.value).filter((v): v is number => v !== null);
  const max = Math.max(1, target ?? 0, ...vals) * 1.1;
  const x = (i: number) => P.l + (i / Math.max(1, data.length - 1)) * (W - P.l - P.r);
  const y = (v: number) => H - P.b - (v / max) * (H - P.t - P.b);
  const bw = Math.max(2, (W - P.l - P.r) / data.length - 3);

  let path = "";
  data.forEach((d, i) => { if (d.value !== null) path += `${path && data[i - 1]?.value !== null ? "L" : "M"}${x(i).toFixed(1)} ${y(d.value).toFixed(1)}`; });

  const h = hover !== null ? data[hover] : undefined;
  return (
    <figure className="relative w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={label} preserveAspectRatio="none" style={{ height }}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const stepW = (W - P.l - P.r) / Math.max(1, data.length - 1);
          const i = Math.round((((e.clientX - r.left) / r.width) * W - P.l) / stepW);
          setHover(Math.max(0, Math.min(data.length - 1, i)));
        }}
      >
        <line x1={P.l} x2={W - P.r} y1={H - P.b} y2={H - P.b} stroke={LINE} strokeWidth="2" vectorEffect="non-scaling-stroke" />
        {target !== undefined && (
          <line x1={P.l} x2={W - P.r} y1={y(target)} y2={y(target)} stroke={LINE} strokeWidth="1.5" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" opacity="0.6" />
        )}
        {kind === "bar"
          ? data.map((d, i) =>
              d.value === null ? null : (
                <motion.rect key={d.date} x={x(i) - bw / 2} width={bw} y={y(d.value)} height={H - P.b - y(d.value)} rx="2"
                  fill={cssColor(color, false, hover === i ? 1 : 0.85)} stroke={LINE} strokeWidth="1.5" vectorEffect="non-scaling-stroke"
                  style={{ transformOrigin: `${x(i)}px ${H - P.b}px` }}
                  initial={{ scaleY: level === "off" ? 1 : 0 }} animate={{ scaleY: 1 }} transition={{ duration: dur(level, 0.5), ease: EASE.out, delay: level === "off" ? 0 : i * 0.008 }} />
              ),
            )
          : (
            <>
              <motion.path d={path} fill="none" stroke={cssColor(color, true)} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke"
                initial={pl(level === "off" ? 1 : 0)} animate={pl(1)} transition={{ duration: dur(level, 0.9), ease: EASE.pencil }} />
              {data.map((d, i) => d.value !== null && (hover === i || data.length <= 31) && (
                <circle key={d.date} cx={x(i)} cy={y(d.value)} r={hover === i ? 5 : 2.5} fill={hover === i ? cssColor(color) : LINE} stroke={LINE} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              ))}
            </>
          )}
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={P.t} y2={H - P.b} stroke={LINE} strokeWidth="1" opacity="0.35" vectorEffect="non-scaling-stroke" />}
      </svg>
      <figcaption className="mt-1 flex justify-between text-[11px] font-semibold text-muted">
        <span>{data[0] && format(fromISO(data[0].date), "MMM d")}</span>
        <span aria-live="polite" className="text-ink">{h ? `${format(fromISO(h.date), "EEE MMM d")} · ${h.value === null ? "no entry" : fmt(h.value)}` : ""}</span>
        <span>{data.length > 0 && format(fromISO(data[data.length - 1].date), "MMM d")}</span>
      </figcaption>
    </figure>
  );
}
