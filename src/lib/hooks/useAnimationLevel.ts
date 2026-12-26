"use client";
import { useSyncExternalStore } from "react";
import type { AnimationLevel } from "@/lib/types";
import { useStore } from "@/store";

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * The effective animation level: the user's setting, forced to "off" when the OS
 * asks for reduced motion. While hydrating, React uses the server snapshot (no
 * preference) so markup matches; it then re-renders with the real value.
 */
export function useAnimationLevel(): AnimationLevel {
  const level = useStore((s) => s.settings.animationLevel);
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
  return reduced ? "off" : level;
}
