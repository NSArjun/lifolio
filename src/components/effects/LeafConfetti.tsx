"use client";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/store";
import { useUI } from "@/store/ui";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { delight } from "@/lib/motion";
import { cssColor } from "@/lib/theme/colors";
import { COLOR_KEYS, type ColorKey } from "@/lib/types";

const LEAF = "M10 1 C17 4 19 12 10 19 C1 12 3 4 10 1 Z";

/** One burst of tiny leaves in the user's habit colours. Fires once per trigger. */
export function LeafConfetti({ triggerKey = "confettiKey", count = 34, paper = false }: { triggerKey?: "confettiKey"; count?: number; paper?: boolean }) {
  const key = useUI((s) => s[triggerKey]);
  const habits = useStore((s) => s.habits);
  const level = useAnimationLevel();
  const [burst, setBurst] = useState(0);
  useEffect(() => { if (key && delight(level)) setBurst(key); }, [key, level]);
  const colors = useMemo<ColorKey[]>(() => {
    const c = Array.from(new Set(habits.filter((h) => !h.archived).map((h) => h.color)));
    return c.length ? c : [...COLOR_KEYS];
  }, [habits]);
  const pieces = useMemo(
    () => Array.from({ length: count }, (_, i) => ({
      x: (Math.random() - 0.5) * 900, y: 260 + Math.random() * 420, r: (Math.random() - 0.5) * 720,
      s: 0.7 + Math.random() * 0.8, d: Math.random() * 0.25, c: colors[i % colors.length],
    })),
    [burst, colors, count], // eslint-disable-line react-hooks/exhaustive-deps
  );
  if (!burst) return null;
  return <ConfettiBurst key={burst} pieces={pieces} paper={paper} onDone={() => setBurst(0)} />;
}

export function ConfettiBurst({ pieces, paper, onDone }: { pieces: { x: number; y: number; r: number; s: number; d: number; c: ColorKey }[]; paper?: boolean; onDone: () => void }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-24 z-[65] flex justify-center">
      {pieces.map((p, i) => (
        <motion.svg
          key={i}
          viewBox="0 0 20 20"
          width={paper ? 14 : 16}
          height={paper ? 10 : 16}
          className="absolute"
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 0.4 }}
          animate={{ x: p.x, y: [0, -120 - p.s * 60, p.y], rotate: p.r, opacity: [1, 1, 0], scale: p.s }}
          transition={{ duration: 1.8, delay: p.d, ease: [0.2, 0.6, 0.4, 1], times: [0, 0.3, 1] }}
          onAnimationComplete={i === 0 ? onDone : undefined}
        >
          {paper ? (
            <rect x="1" y="4" width="18" height="12" rx="2" fill={cssColor(p.c)} stroke="rgb(var(--onpastel))" strokeWidth="1.5" />
          ) : (
            <path d={LEAF} fill={cssColor(p.c)} stroke="rgb(var(--onpastel))" strokeWidth="1.5" />
          )}
        </motion.svg>
      ))}
    </div>
  );
}
