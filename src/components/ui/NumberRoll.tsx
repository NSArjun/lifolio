"use client";
import { motion } from "framer-motion";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { dur, EASE } from "@/lib/motion";

const DIGITS = "0123456789";

/** Odometer-style counter: each digit rolls to its new value. */
export function NumberRoll({ value, className, suffix }: { value: number | string; className?: string; suffix?: string }) {
  const level = useAnimationLevel();
  const text = String(value);
  return (
    <span className={className} aria-label={`${text}${suffix ?? ""}`} role="text" style={{ fontVariantNumeric: "tabular-nums" }}>
      <span aria-hidden className="inline-flex overflow-hidden leading-none" style={{ height: "1em", lineHeight: 1 }}>
        {text.split("").map((ch, i) => {
          const d = DIGITS.indexOf(ch);
          if (d < 0) return <span key={`${i}-${ch}`}>{ch}</span>;
          return (
            <span key={text.length - i} className="relative inline-block" style={{ height: "1em" }}>
              <span className="invisible">0</span>
              <motion.span
                className="absolute left-0 top-0 flex flex-col"
                initial={false}
                animate={{ y: `${-d}em` }}
                transition={{ duration: dur(level, 0.45), ease: EASE.out }}
              >
                {DIGITS.split("").map((x) => (
                  <span key={x} style={{ height: "1em" }}>{x}</span>
                ))}
              </motion.span>
            </span>
          );
        })}
      </span>
      {suffix && <span aria-hidden>{suffix}</span>}
    </span>
  );
}
