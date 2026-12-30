"use client";
import clsx from "clsx";
import { motion } from "framer-motion";
import type { ColorKey } from "@/lib/types";
import { cssColor } from "@/lib/theme/colors";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { dur, EASE } from "@/lib/motion";

export interface Bar { label: string; value: number | null; color?: ColorKey; title?: string }

/**
 * Chunky vertical bars for categories (weekdays, months). Values are 0–1.
 * `highlight` gets the deep shade and a bold label.
 */
export function CategoryBars({ bars, color = "sky", height = 120, highlight, label, format = (v) => `${Math.round(v * 100)}%`, showValues = false }: {
  bars: Bar[]; color?: ColorKey; height?: number; highlight?: number; label: string; format?: (v: number) => string;
  /** Print each value above its bar. */
  showValues?: boolean;
}) {
  const level = useAnimationLevel();
  return (
    <div role="img" aria-label={label}>
      <div className="flex items-end gap-1.5 border-b-2 border-line" style={{ height }}>
        {bars.map((b, i) => (
          <div key={b.label + i} className="flex h-full flex-1 flex-col justify-end" title={b.title ?? `${b.label}: ${b.value === null ? "no data" : format(b.value)}`}>
            {showValues && b.value !== null && (
              <span className={clsx("mb-0.5 text-center text-[10px] tabular-nums leading-[14px]", highlight === i ? "font-extrabold" : "font-bold text-muted")}>{format(b.value)}</span>
            )}
            {b.value !== null && (
              <motion.div className="w-full rounded-t-md border-2 border-b-0 border-line shadow-hard-xs"
                style={{ height: showValues ? `max(4px, calc((100% - 16px) * ${b.value}))` : `${Math.max(4, b.value * 100)}%`, background: cssColor(b.color ?? color, highlight === i), transformOrigin: "bottom" }}
                initial={{ scaleY: level === "off" ? 1 : 0 }} animate={{ scaleY: 1 }}
                transition={{ duration: dur(level, 0.5), ease: EASE.out, delay: level === "off" ? 0 : i * 0.03 }} />
            )}
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-1.5">
        {bars.map((b, i) => (
          <span key={b.label + i} className={clsx("flex-1 truncate text-center text-[10px] uppercase tracking-wide", highlight === i ? "font-extrabold text-ink" : "font-bold text-muted")}>{b.label}</span>
        ))}
      </div>
    </div>
  );
}
