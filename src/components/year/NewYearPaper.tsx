"use client";
import { useEffect, useMemo, useState } from "react";
import { COLOR_KEYS, type ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { delight } from "@/lib/motion";
import { ConfettiBurst } from "@/components/effects/LeafConfetti";

/** On Jan 1 of the focus year, the first visit here throws paper confetti. Once. */
export function NewYearPaper({ year, today }: { year: number; today: ISODate }) {
  const enabled = useStore((s) => s.settings.easterEggs);
  const celebrated = useStore((s) => s.eggs.newYearCelebrated);
  const setEggs = useStore((s) => s.setEggs);
  const level = useAnimationLevel();
  const [show, setShow] = useState(false);
  const pieces = useMemo(() => Array.from({ length: 46 }, (_, i) => ({
    x: (Math.random() - 0.5) * 1000, y: 280 + Math.random() * 420, r: (Math.random() - 0.5) * 900,
    s: 0.8 + Math.random() * 0.9, d: Math.random() * 0.3, c: COLOR_KEYS[i % COLOR_KEYS.length],
  })), []);

  useEffect(() => {
    if (!enabled || celebrated || today !== `${year}-01-01`) return;
    setEggs({ newYearCelebrated: true });
    if (delight(level)) setShow(true);
  }, [enabled, celebrated, today, year, level, setEggs]);

  return show ? <ConfettiBurst pieces={pieces} paper onDone={() => setShow(false)} /> : null;
}
