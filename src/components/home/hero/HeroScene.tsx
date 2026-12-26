"use client";
import { motion, useSpring } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import type { TimeOfDay } from "@/lib/date";
import { cssColor, LINE } from "@/lib/theme/colors";
import { HILLS, PATH, VB } from "./geometry";
import { Sky } from "./Sky";
import { Sprout } from "./Sprout";
import { Walker } from "./Walker";

const SKY_TINT: Record<TimeOfDay, string> = {
  morning: cssColor("butter", false, 0.28),
  afternoon: cssColor("sky", false, 0.35),
  evening: cssColor("coral", false, 0.35),
  night: "rgb(var(--night))",
};

export interface SceneProps {
  tod: TimeOfDay;
  progress: number;
  loop: boolean;
  parallax: boolean;
  pointer: { x: number; y: number }; // -1..1
  nightcap: boolean;
  steam: boolean;
  jump: boolean;
  onLeafDrop?: () => void;
}

/** One parallax layer: a full-size SVG that shifts by up to `depth` × 6px. */
function Layer({ depth, pointer, enabled, children }: { depth: number; pointer: SceneProps["pointer"]; enabled: boolean; children: ReactNode }) {
  const x = useSpring(0, { stiffness: 60, damping: 20 });
  const y = useSpring(0, { stiffness: 60, damping: 20 });
  useEffect(() => {
    x.set(enabled ? -pointer.x * 6 * depth : 0);
    y.set(enabled ? -pointer.y * 3 * depth : 0);
  }, [pointer, enabled, depth, x, y]);
  return (
    <motion.div aria-hidden className="pointer-events-none absolute inset-[-8px]" style={{ x, y }}>
      <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio="xMaxYMax slice" className="h-full w-full">{children}</svg>
    </motion.div>
  );
}

/** The hero's hand-built inline SVG landscape. */
export function HeroScene(p: SceneProps) {
  const stroke = { stroke: LINE, strokeWidth: 2.5, strokeLinejoin: "round" as const };
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: SKY_TINT[p.tod] }}>
      <Layer depth={0.25} pointer={p.pointer} enabled={p.parallax}>
        <Sky tod={p.tod} loop={p.loop} nightcap={p.nightcap} steam={p.steam} />
      </Layer>
      <Layer depth={0.5} pointer={p.pointer} enabled={p.parallax}>
        <path d={HILLS.far} fill={cssColor("butter", p.tod === "night")} {...stroke} />
      </Layer>
      <Layer depth={0.8} pointer={p.pointer} enabled={p.parallax}>
        <path d={HILLS.near} fill={cssColor("sage", true)} {...stroke} />
        <path d={HILLS.main} fill={cssColor("sage")} {...stroke} />
        <path d={PATH} fill="none" stroke={LINE} strokeWidth="13" strokeLinecap="round" />
        <path d={PATH} fill="none" stroke="rgb(var(--paper))" strokeWidth="8.5" strokeLinecap="round" />
        <path d={PATH} fill="none" stroke={LINE} strokeWidth="1.5" strokeDasharray="2 10" strokeLinecap="round" opacity="0.35" />
        <g className={p.loop ? "hero-sway" : undefined}>
          <path d="M1054 178 q-3 -9 -9 -13 M1060 178 q0 -12 2 -18 M1066 178 q3 -8 9 -11" fill="none" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
        </g>
        <Walker loop={p.loop} jump={p.jump} />
        {/* pointer-events re-enabled just for the draggable sprout */}
        <g style={{ pointerEvents: "auto" }}>
          <Sprout progress={p.progress} interactive={!!p.onLeafDrop} onLeafDrop={p.onLeafDrop} />
        </g>
      </Layer>
      <Layer depth={1} pointer={p.pointer} enabled={p.parallax}>
        <path d={HILLS.front} fill={cssColor("butter", true)} {...stroke} />
      </Layer>
    </div>
  );
}
