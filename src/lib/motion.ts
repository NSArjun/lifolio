/**
 * Lifolio motion system. Every duration, spring and distance lives here and
 * is scaled by the user's animation level (Full · Subtle · Off).
 * Rule of thumb: transform + opacity only, 150–350ms, high damping.
 */
import type { Transition } from "framer-motion";
import type { AnimationLevel } from "@/lib/types";

export const DURATION = { fast: 0.15, base: 0.22, slow: 0.35, page: 0.28 } as const;

/** High-damping UI springs: no wobble. */
export const SPRING = {
  ui: { type: "spring", stiffness: 520, damping: 40, mass: 0.8 },
  soft: { type: "spring", stiffness: 260, damping: 32 },
  /** Deliberate "delight" springs are allowed a little overshoot. */
  delight: { type: "spring", stiffness: 420, damping: 14 },
  stamp: { type: "spring", stiffness: 700, damping: 22 },
} as const;

export const EASE = {
  out: [0.22, 1, 0.36, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
  pencil: [0.45, 0.05, 0.25, 1] as const,
};

const FACTOR: Record<AnimationLevel, number> = { full: 1, subtle: 0.55, off: 0 };

export function motionFactor(level: AnimationLevel): number {
  return FACTOR[level];
}

/** Scale a distance (px / deg) by animation level. */
export function dist(level: AnimationLevel, value: number): number {
  return value * FACTOR[level];
}

/** Returns a transition appropriate for the level; "off" collapses to instant. */
export function tx(level: AnimationLevel, base: Transition): Transition {
  if (level === "off") return { duration: 0 };
  if (level === "subtle" && "duration" in base && typeof base.duration === "number") {
    return { ...base, duration: base.duration * 0.8 };
  }
  return base;
}

export function dur(level: AnimationLevel, seconds: number): number {
  if (level === "off") return 0;
  return level === "subtle" ? seconds * 0.8 : seconds;
}

/** Whether ambient loops (hero scene, flicker, wiggle) should run at all. */
export function ambient(level: AnimationLevel): boolean {
  return level === "full";
}

/** Whether one-off delight moments (confetti, bloom, bee) play. */
export function delight(level: AnimationLevel): boolean {
  return level !== "off";
}

// ---------- Signature presets ----------
export const cardPress = (level: AnimationLevel) => ({
  rest: { x: 0, y: 0 },
  hover: { x: dist(level, -1), y: dist(level, -2) },
  press: { x: dist(level, 3), y: dist(level, 3) },
});

export const pageSheet = (level: AnimationLevel) => ({
  initial: { opacity: level === "off" ? 1 : 0, y: dist(level, 18) },
  animate: { opacity: 1, y: 0, transition: tx(level, { duration: DURATION.page, ease: EASE.out }) },
  exit: { opacity: level === "off" ? 1 : 0, transition: { duration: dur(level, 0.12) } },
});

export const stamp = (level: AnimationLevel) => ({
  initial: { scale: level === "off" ? 1 : 1.3, rotate: dist(level, -12), opacity: 0 },
  animate: { scale: 1, rotate: 0, opacity: 1, transition: tx(level, SPRING.stamp) },
});

export const crumple = (level: AnimationLevel) => ({
  exit: {
    scale: level === "off" ? 1 : 0.4,
    rotate: dist(level, 14),
    y: dist(level, 40),
    opacity: 0,
    transition: { duration: dur(level, 0.26), ease: EASE.inOut },
  },
});

/**
 * `pathLength` target. framer-motion 11's `Target` type collapses SVG
 * pathLength to `never` with @types/react 18.3, so we narrow it here once.
 */
export const pl = (v: number) => ({ pathLength: v }) as unknown as import("framer-motion").Target;
