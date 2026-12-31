"use client";
import { motion } from "framer-motion";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { useMounted } from "@/lib/hooks/useMounted";

export type LogoTheme = "light" | "dark";

interface LogoMarkProps {
  size?: number;
  /** Play the intro: the tile springs in with a small turn. */
  animate?: boolean;
  className?: string;
  title?: string;
}

/** The app icon: a glass tile in a warm sunrise gradient holding a white spark. */
export function LogoMark({ size = 40, animate = false, className = "", title = "Lifolio" }: LogoMarkProps) {
  const level = useAnimationLevel();
  const mounted = useMounted();
  // Only animate after mount so server HTML and first client render match.
  const play = animate && mounted && level !== "off";
  return (
    <motion.img
      key={play ? "anim" : "static"}
      src="/brand/lifolio-icon-256.webp"
      width={size}
      height={size}
      alt={title}
      draggable={false}
      className={`shrink-0 select-none ${className}`}
      style={{ width: size, height: size, filter: "drop-shadow(0 2px 6px rgb(255 120 70 / 0.22))" }}
      {...(play ? { initial: { scale: 0.6, rotate: -18, opacity: 0 }, animate: { scale: 1, rotate: 0, opacity: 1 }, transition: { type: "spring", stiffness: 260, damping: 15 } } : {})}
    />
  );
}
