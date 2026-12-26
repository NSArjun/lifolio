"use client";
import clsx from "clsx";
import { motion } from "framer-motion";
import { useId, type ReactNode } from "react";
import { COLOR_KEYS, type ColorKey } from "@/lib/types";
import { BG } from "@/lib/theme/colors";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { SPRING, tx } from "@/lib/motion";

/** Pill segmented control with a sliding ink thumb (shared layoutId). */
export function Segmented<T extends string>({ value, options, onChange, label, size = "md" }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void; label: string; size?: "sm" | "md" }) {
  const id = useId();
  const level = useAnimationLevel();
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full border-2 border-line bg-paper p-0.5 shadow-hard-sm">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={clsx("relative rounded-full font-semibold transition-colors", size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3.5 py-1 text-sm", active ? "text-cream" : "text-ink hover:bg-ink/5")}
          >
            {active && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-full bg-ink" transition={tx(level, SPRING.ui)} />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  const level = useAnimationLevel();
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-1.5">
      <span>
        <span className="block font-semibold">{label}</span>
        {description && <span className="block text-sm text-muted">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={clsx("relative h-7 w-12 shrink-0 rounded-full border-2 border-line transition-colors", checked ? "bg-mint" : "bg-paper")}
      >
        <motion.span
          className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full border-2 border-line bg-card"
          initial={false}
          animate={{ x: checked ? 18 : 0 }}
          transition={tx(level, SPRING.ui)}
        />
      </button>
    </label>
  );
}

export function ColorPicker({ value, onChange, label = "Color" }: { value: ColorKey; onChange: (c: ColorKey) => void; label?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {COLOR_KEYS.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={value === c}
          aria-label={c}
          onClick={() => onChange(c)}
          className={clsx("h-8 w-8 rounded-full border-2 border-line transition-transform", BG[c], value === c ? "scale-110 shadow-hard-sm" : "hover:-translate-y-0.5")}
        >
          {value === c && <span className="block text-center text-sm font-black on-pastel">✓</span>}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, children, hint, className }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return (
    <label className={clsx("block", className)}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

/** Weekday toggle row, ordered from the user's week start. */
export function DayPicker({ value, onChange, order }: { value: number[]; onChange: (d: number[]) => void; order: number[] }) {
  const L = ["S", "M", "T", "W", "T", "F", "S"];
  const N = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return (
    <div className="flex gap-1.5" role="group" aria-label="Scheduled days">
      {order.map((d) => {
        const on = value.includes(d);
        return (
          <button
            key={d}
            type="button"
            aria-pressed={on}
            aria-label={N[d]}
            onClick={() => onChange(on ? value.filter((x) => x !== d) : [...value, d].sort())}
            className={clsx("h-8 w-8 rounded-full border-2 border-line text-xs font-bold", on ? "bg-ink text-cream" : "bg-paper hover:bg-ink/5")}
          >
            {L[d]}
          </button>
        );
      })}
    </div>
  );
}
