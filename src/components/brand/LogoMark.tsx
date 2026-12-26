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
  /** Play the 1.2s draw-in (ring → stem → leaves → check). */
  animate?: boolean;
  /** Wrap in the bubblegum app-icon container. */
  container?: boolean;
  className?: string;
  title?: string;
}

const C = geo.colors;

/** The "sprout ring" — a 75% progress ring with a sprout outgrowing its gap. */
export function LogoMark({ size = 40, theme = "light", animate = false, container = false, className, title = "Lifolio" }: LogoMarkProps) {
  const level = useAnimationLevel();
  const mounted = useMounted();
  // Only animate after mount so server HTML and first client render match.
  const play = animate && mounted && level !== "off";
  const stroke = theme === "dark" && !container ? C.cream : C.ink;
  const small = size <= 24;
  const f = geo.full;
  const s = geo.small;

  const draw = (delay: number, duration: number) =>
    play
      ? { initial: pl(0), animate: pl(1), transition: { delay, duration, ease: [0.45, 0.05, 0.25, 1] as const } }
      : {};
  const unfold = (delay: number, bounce = false) =>
    play
      ? {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: 1 },
          transition: { delay, type: "spring", stiffness: bounce ? 520 : 380, damping: bounce ? 12 : 18 },
        }
      : {};

  const inner = small ? (
    <g fill="none" stroke={stroke} strokeWidth={s.stroke} strokeLinecap="round" strokeLinejoin="round">
      <path d={s.ring} />
      <path d={s.stem} />
      <path d={s.leafRight} fill={C.butter} />
    </g>
  ) : (
    <g fill="none" stroke={stroke} strokeWidth={f.stroke} strokeLinecap="round" strokeLinejoin="round">
      <motion.path d={f.ring} {...draw(0, 0.5)} />
      <motion.path d={f.stem} {...draw(0.4, 0.35)} />
      <motion.path
        d={f.leafLeft}
        fill={C.sage}
        style={{ transformOrigin: `${f.leafLeftOrigin[0]}px ${f.leafLeftOrigin[1]}px`, transformBox: "view-box" }}
        {...unfold(0.7)}
      />
      <motion.path
        d={f.leafRight}
        fill={C.butter}
        style={{ transformOrigin: `${f.leafRightOrigin[0]}px ${f.leafRightOrigin[1]}px`, transformBox: "view-box" }}
        {...unfold(0.92, true)}
      />
    </g>
  );

  return (
    <svg
      key={play ? "anim" : "static"}
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={title}
    >
      {container && (
        <rect x="2" y="2" width="56" height="56" rx="12.3" fill={C.bubblegum} stroke={C.ink} strokeWidth="2.5"
          style={{ filter: `drop-shadow(3px 3px 0 ${C.ink})` }} />
      )}
      {container ? <g transform="translate(6 6) scale(0.75)">{inner}</g> : inner}
    </svg>
  );
}
