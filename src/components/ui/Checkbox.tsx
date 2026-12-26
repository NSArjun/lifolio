"use client";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import type { ColorKey } from "@/lib/types";
import { BG } from "@/lib/theme/colors";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { dur, stamp } from "@/lib/motion";

interface CheckboxProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  color?: ColorKey;
  label: string;
  size?: number;
  className?: string;
}

/** Rounded-square checkbox. Checking "stamps" the mark in and leaves a fading ink ring. */
export function Checkbox({ checked, onChange, color = "mint", label, size = 22, className }: CheckboxProps) {
  const level = useAnimationLevel();
  const s = stamp(level);
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => { e.stopPropagation(); onChange(!checked); }}
      className={clsx(
        "relative inline-flex shrink-0 items-center justify-center rounded-[7px] border-2 border-line transition-colors duration-150",
        checked ? BG[color] : "bg-paper hover:bg-ink/5",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <AnimatePresence initial={false}>
        {checked && (
          <motion.svg key="check" viewBox="0 0 24 24" className="h-[78%] w-[78%]" {...s} exit={{ opacity: 0, transition: { duration: dur(level, 0.1) } }}>
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="rgb(var(--onpastel))" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          </motion.svg>
        )}
        {checked && level !== "off" && (
          <motion.span
            key="ring"
            aria-hidden
            className="pointer-events-none absolute inset-[-3px] rounded-[9px] border-2 border-line"
            initial={{ opacity: 0.45, scale: 1 }}
            animate={{ opacity: 0, scale: 1.7 }}
            transition={{ duration: dur(level, 0.5), ease: "easeOut" }}
          />
        )}
      </AnimatePresence>
    </button>
  );
}
