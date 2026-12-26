"use client";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import type { ColorKey } from "@/lib/types";
import { cssColor, LINE } from "@/lib/theme/colors";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { dur, EASE, pl } from "@/lib/motion";

/** Ring that draws itself in like a pencil stroke on first view, then eases between values. */
export function ProgressRing({ value, size = 120, stroke = 12, color = "mint", children, label }: { value: number; size?: number; stroke?: number; color?: ColorKey; children?: ReactNode; label?: string }) {
  const level = useAnimationLevel();
  const r = (size - stroke) / 2 - 2;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={label ?? `${Math.round(v * 100)}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r + stroke / 2} fill="none" stroke={LINE} strokeWidth="2" />
        <circle cx={size / 2} cy={size / 2} r={r - stroke / 2} fill="none" stroke={LINE} strokeWidth="2" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--paper))" strokeWidth={stroke - 2} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={cssColor(color)}
          strokeWidth={stroke - 2}
          strokeLinecap="butt"
          initial={pl(level === "off" ? v : 0)}
          animate={pl(v)}
          transition={{ duration: dur(level, 0.9), ease: EASE.pencil }}
          style={{ opacity: v > 0 ? 1 : 0 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

/** Thin ink-outlined bar that pencil-draws to its value. */
export function ProgressBar({ value, color = "mint", height = 12, label }: { value: number; color?: ColorKey; height?: number; label?: string }) {
  const level = useAnimationLevel();
  const v = Math.max(0, Math.min(1, value));
  return (
    <div
      className="relative w-full overflow-hidden rounded-full border-2 border-line bg-paper"
      style={{ height }}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      aria-label={label}
    >
      <motion.div
        className="absolute inset-y-0 left-0 w-full origin-left"
        style={{ background: cssColor(color) }}
        initial={{ scaleX: level === "off" ? v : 0 }}
        animate={{ scaleX: v }}
        transition={{ duration: dur(level, 0.8), ease: EASE.pencil }}
      />
    </div>
  );
}
