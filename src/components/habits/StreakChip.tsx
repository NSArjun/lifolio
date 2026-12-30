"use client";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { ambient } from "@/lib/motion";
import { NumberRoll } from "@/components/ui/NumberRoll";

/** 🔥 that flickers subtly only when the streak just went up. */
export function StreakFlame({ streak }: { streak: number }) {
  const level = useAnimationLevel();
  const prev = useRef(streak);
  const [flicker, setFlicker] = useState(0);
  useEffect(() => {
    if (streak > prev.current) setFlicker((f) => f + 1);
    prev.current = streak;
  }, [streak]);

  return (
    <motion.span
      key={flicker}
      aria-hidden
      className="inline-block origin-bottom"
      animate={flicker && ambient(level) ? { scaleY: [1, 1.18, 0.94, 1.1, 1], rotate: [0, -6, 4, -2, 0] } : undefined}
      transition={{ duration: 0.9, ease: "easeInOut" }}
    >
      🔥
    </motion.span>
  );
}

/** 🔥 streak chip. */
export function StreakChip({ streak, size = "sm" }: { streak: number; size?: "sm" | "lg" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border-2 border-line font-bold ${streak > 0 ? "bg-butter on-pastel" : "bg-paper text-muted"} ${size === "lg" ? "px-3 py-1 text-base" : "px-2 py-0.5 text-xs"}`}
      aria-label={`${streak} day streak`}
    >
      <StreakFlame streak={streak} />
      <NumberRoll value={streak} />
    </span>
  );
}
