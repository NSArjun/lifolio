"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useUI } from "@/store/ui";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { delight } from "@/lib/motion";
import { CharmArt } from "@/components/art/CharmArt";
import { cssColor, LINE } from "@/lib/theme/colors";
import { COLOR_KEYS } from "@/lib/types";

/** Fires once per bump of a UI counter, if delight animations are allowed. */
function useBurst(key: "beeKey" | "sproutField", ms: number) {
  const n = useUI((s) => s[key]);
  const level = useAnimationLevel();
  const [on, setOn] = useState(0);
  useEffect(() => {
    if (!n || !delight(level)) return;
    setOn(n);
    const t = setTimeout(() => setOn(0), ms);
    return () => clearTimeout(t);
  }, [n, level, ms]);
  return on;
}

function Flower({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 60 80" width="60" height="80" aria-hidden>
      <path d="M30 78V40" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
      <path d="M30 60c-10-2-14-10-12-14 6 0 12 6 12 14z" fill={cssColor("sage")} stroke={LINE} strokeWidth="2.5" />
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="30" cy="16" rx="8" ry="12" fill={color} stroke={LINE} strokeWidth="2.5" transform={`rotate(${r} 30 28)`} />
      ))}
      <circle cx="30" cy="28" r="7" fill={cssColor("butter")} stroke={LINE} strokeWidth="2.5" />
    </svg>
  );
}

/** Seven knocks: a bee loops in, visits a flower, and buzzes off. */
function BeeVisit() {
  const on = useBurst("beeKey", 3400);
  if (!on) return null;
  return (
    <div key={on} aria-hidden className="pointer-events-none fixed inset-0 z-[55] overflow-hidden">
      <motion.div className="absolute bottom-6 right-[12%] origin-bottom" initial={{ scaleY: 0 }} animate={{ scaleY: [0, 1, 1, 0] }} transition={{ duration: 3.2, times: [0, 0.15, 0.85, 1] }}>
        <Flower color={cssColor("bubblegum")} />
      </motion.div>
      <motion.div className="absolute left-0 top-0"
        initial={{ x: -80, y: 160 }}
        animate={{ x: ["-5vw", "30vw", "55vw", "86vw", "86vw", "110vw"], y: ["20vh", "8vh", "34vh", "calc(100vh - 120px)", "calc(100vh - 120px)", "6vh"], rotate: [10, -12, 14, 0, 0, -20] }}
        transition={{ duration: 3.2, times: [0, 0.2, 0.4, 0.58, 0.78, 1], ease: "easeInOut" }}>
        <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 0.25, repeat: 12 }}><CharmArt id="bee" size={52} /></motion.div>
      </motion.div>
    </div>
  );
}

/** Konami code: a field of sprouts pops up along the bottom edge, sways, settles. */
function SproutField() {
  const on = useBurst("sproutField", 4200);
  if (!on) return null;
  const n = 18;
  return (
    <div key={on} aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 z-[55] flex h-28 items-end justify-around px-4">
      {Array.from({ length: n }, (_, i) => {
        const h = 50 + ((i * 37) % 45);
        const c = COLOR_KEYS[i % COLOR_KEYS.length];
        return (
          <motion.svg key={i} viewBox="0 0 40 100" width="34" height={h} className="origin-bottom"
            initial={{ scaleY: 0, opacity: 1 }} animate={{ scaleY: [0, 1.08, 1, 1, 0], rotate: [0, -4, 4, -2, 0], opacity: [1, 1, 1, 1, 0] }}
            transition={{ duration: 4, delay: i * 0.04, times: [0, 0.18, 0.3, 0.85, 1] }}>
            <path d="M20 100V40" stroke={LINE} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M20 56C8 54 2 44 4 34c10 0 16 10 16 22z" fill={cssColor("sage")} stroke={LINE} strokeWidth="2.5" />
            <path d="M20 46c12-2 18-12 16-22-10 0-16 10-16 22z" fill={cssColor(c)} stroke={LINE} strokeWidth="2.5" />
          </motion.svg>
        );
      })}
    </div>
  );
}

export function EggOverlays() {
  return <><BeeVisit /><SproutField /></>;
}
