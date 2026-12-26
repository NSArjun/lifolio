"use client";
import { useReducedMotion } from "framer-motion";
import { useStore } from "@/store";
import type { AnimationLevel } from "@/lib/types";

/** The effective animation level: the user's setting, forced Off by prefers-reduced-motion. */
export function useAnimationLevel(): AnimationLevel {
  const level = useStore((s) => s.settings.animationLevel);
  const reduced = useReducedMotion();
  return reduced ? "off" : level;
}
