"use client";
import { motion } from "framer-motion";
import geo from "./geometry.json";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { pl } from "@/lib/motion";
import { useMounted } from "@/lib/hooks/useMounted";

export type LogoTheme = "light" | "dark";

interface LogoMarkProps {
  size?: number;
  theme?: LogoTheme;
  /** Play the intro: the page swings in, then the check is ticked. */
  animate?: boolean;
  /** Wrap in the ink app-icon tile. */
  container?: boolean;
  /** Draw the check inside the bracket (off when the wordmark sits there). */
  check?: boolean;
  className?: string;
  title?: string;
}

const C = geo.colors;
const M = geo.mark;

/**
 * A bold planner page drawn as an open bracket with two ring tabs; its base
 * sweeps up to the right, and it holds a check: plan it, tick it off, rise.
 */
export function LogoMark({ size = 40, theme = "light", animate = false, container = false, check = true, className, title = "Lifolio" }: LogoMarkProps) {
  const level = useAnimationLevel();
  const mounted = useMounted();
  // Only animate after mount so server HTML and first client render match.
  const play = animate && mounted && level !== "off";
  const dark = theme === "dark" || container;
  const fill = dark ? C.cream : C.ink;
  const tick = dark ? C.butter : C.ink;

  const mark = (
    <>
      <motion.g
        style={{ transformOrigin: "10px 56px", transformBox: "view-box" }}
        {...(play ? { initial: { rotate: -14, opacity: 0, y: 4 }, animate: { rotate: 0, opacity: 1, y: 0 }, transition: { type: "spring", stiffness: 260, damping: 16 } } : {})}
      >
        <path d={M.body} fill={fill} />
        {M.rings.map((r, i) => (
          <motion.rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx={r.w / 2} fill={fill}
            {...(play ? { initial: { y: r.y + 5 }, animate: { y: r.y }, transition: { delay: 0.25 + i * 0.08, type: "spring", stiffness: 500, damping: 14 } } : {})} />
        ))}
      </motion.g>
      {check && (
        <motion.path d={M.check} fill="none" stroke={tick} strokeWidth={M.checkStroke} strokeLinecap="round" strokeLinejoin="round"
          {...(play ? { initial: pl(0), animate: pl(1), transition: { delay: 0.45, duration: 0.35, ease: [0.45, 0.05, 0.25, 1] } } : {})} />
      )}
    </>
  );

  return (
    <svg key={play ? "anim" : "static"} viewBox="0 0 64 64" width={size} height={size} className={className} role="img" aria-label={title}>
      {container && <rect x="1" y="1" width="62" height="62" rx="15" fill={C.ink} />}
      {container ? <g transform="translate(9.5 8.5) scale(0.74)">{mark}</g> : mark}
    </svg>
  );
}
