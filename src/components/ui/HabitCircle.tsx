"use client";
import { motion } from "framer-motion";
import { useRef, useState } from "react";
import clsx from "clsx";
import type { ColorKey } from "@/lib/types";
import { cssColor } from "@/lib/theme/colors";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { dur, stamp } from "@/lib/motion";

interface Props {
  done: boolean;
  partial?: number; // 0–1 for count habits in progress
  color: ColorKey;
  label: string;
  onToggle: () => void;
  size?: number;
  disabled?: boolean;
}

/** Large circular check. Filling spreads like ink soaking into paper, from the click point. */
export function HabitCircle({ done, partial = 0, color, label, onToggle, size = 40, disabled }: Props) {
  const level = useAnimationLevel();
  const ref = useRef<HTMLButtonElement>(null);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const s = stamp(level);

  return (
    <button
      ref={ref}
      type="button"
      role="checkbox"
      aria-checked={done}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        const r = ref.current?.getBoundingClientRect();
        if (r && e.clientX) setOrigin({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        onToggle();
      }}
      className={clsx(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-line bg-paper disabled:cursor-default disabled:opacity-30",
        !disabled && "hover:shadow-hard-xs",
      )}
      style={{ width: size, height: size }}
    >
      {partial > 0 && !done && (
        <span aria-hidden className="absolute inset-x-0 bottom-0" style={{ height: `${partial * 100}%`, background: cssColor(color, false, 0.55) }} />
      )}
      <motion.span
        aria-hidden
        className="absolute rounded-full"
        style={{ left: `${origin.x}%`, top: `${origin.y}%`, width: size * 2.4, height: size * 2.4, marginLeft: -size * 1.2, marginTop: -size * 1.2, background: cssColor(color) }}
        initial={false}
        animate={{ scale: done ? 1 : 0 }}
        transition={{ duration: dur(level, done ? 0.34 : 0.18), ease: [0.3, 0.7, 0.4, 1] }}
      />
      {done && (
        <motion.svg viewBox="0 0 24 24" className="relative h-1/2 w-1/2" {...s}>
          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="rgb(var(--onpastel))" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      )}
    </button>
  );
}
