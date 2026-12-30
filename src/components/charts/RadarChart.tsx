"use client";
import { motion } from "framer-motion";
import type { ColorKey } from "@/lib/types";
import { cssColor, LINE } from "@/lib/theme/colors";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { dur, EASE } from "@/lib/motion";

export interface RadarAxis { label: string; value: number | null; color: ColorKey }

/** Split a label into at most two lines of ~12 characters, at word breaks where possible. */
function wrap(label: string, max = 12): string[] {
  if (label.length <= max) return [label];
  const words = label.split(" ");
  let first = "";
  while (words.length && (first + " " + words[0]).trim().length <= max) first = (first + " " + words.shift()).trim();
  if (!first) first = words.shift()!.slice(0, max);
  const rest = words.join(" ");
  return [first, rest.length > max ? `${rest.slice(0, max - 1)}…` : rest].filter(Boolean);
}

/**
 * Radar ("spider") chart: one spoke per axis, values 0–1. With six axes it's a
 * hexagon. Ink outlines and a hard offset shadow, like every other card.
 */
export function RadarChart({ axes, color = "sage", size = 300, label }: { axes: RadarAxis[]; color?: ColorKey; size?: number; label: string }) {
  const level = useAnimationLevel();
  const n = axes.length;
  const padX = 92, padY = 52;
  const W = size + padX * 2, H = size + padY * 2, cx = W / 2, cy = H / 2, R = size / 2;
  const at = (i: number, r: number): [number, number] => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  const ring = (f: number) => axes.map((_, i) => at(i, R * f).join(",")).join(" ");
  const pts = axes.map((a, i) => at(i, R * Math.max(0.04, a.value ?? 0)));
  const poly = pts.map((p) => p.join(",")).join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-[28rem]" role="img" aria-label={label}>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon key={f} points={ring(f)} fill={f === 1 ? "rgb(var(--paper))" : "none"} stroke={LINE} strokeWidth={f === 1 ? 2.5 : 1.2} strokeOpacity={f === 1 ? 1 : 0.22} strokeDasharray={f === 1 ? undefined : "4 4"} />
      ))}
      {axes.map((_, i) => { const [x, y] = at(i, R); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={LINE} strokeOpacity="0.22" strokeWidth="1.2" />; })}
      <motion.g style={{ transformOrigin: `${cx}px ${cy}px` }} initial={{ scale: level === "off" ? 1 : 0.2, opacity: level === "off" ? 1 : 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: dur(level, 0.6), ease: EASE.out }}>
        <polygon points={poly} transform="translate(4 4)" fill="rgb(var(--shadow))" opacity="0.9" />
        <polygon points={poly} fill={cssColor(color)} stroke={LINE} strokeWidth="2.5" strokeLinejoin="round" />
        {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6" fill={cssColor(axes[i].color)} stroke={LINE} strokeWidth="2" />)}
      </motion.g>
      {axes.map((a, i) => {
        const [x, y] = at(i, R + 24);
        const anchor = Math.abs(x - cx) < 8 ? "middle" : x > cx ? "start" : "end";
        return (
          <g key={i}>
            {wrap(a.label).map((line, j, all) => (
              <text key={j} x={x} y={y - 2 - (all.length - 1 - j) * 15} textAnchor={anchor} className="fill-ink" style={{ font: "700 13px var(--font-body)" }}>{line}</text>
            ))}
            <text x={x} y={y + 14} textAnchor={anchor} className="fill-muted" style={{ font: "600 12px var(--font-body)" }}>{a.value === null ? "—" : `${Math.round(a.value * 100)}%`}</text>
          </g>
        );
      })}
    </svg>
  );
}
