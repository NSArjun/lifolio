"use client";
import { motion, type HTMLMotionProps } from "framer-motion";
import { forwardRef } from "react";
import clsx from "clsx";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { dist, SPRING, tx } from "@/lib/motion";

/**
 * The signature "card press": a fixed hard shadow sits behind the surface.
 * Hover lifts the surface (so the visible shadow grows); press pushes it down
 * flat onto the shadow, like a physical button. Transform-only.
 */
interface PressableProps extends HTMLMotionProps<"div"> {
  shadow?: number;
  radius?: string;
  disabled?: boolean;
  surfaceClassName?: string;
}

export const Pressable = forwardRef<HTMLDivElement, PressableProps>(function Pressable(
  { shadow = 4, radius = "rounded-card", className, surfaceClassName, children, disabled, ...rest },
  ref,
) {
  const level = useAnimationLevel();
  const lift = disabled ? 0 : 1;
  return (
    <div className={clsx("relative", className)}>
      <div aria-hidden className={clsx("absolute inset-0 bg-[rgb(var(--shadow))]", radius)} style={{ transform: `translate(${shadow}px, ${shadow}px)` }} />
      <motion.div
        ref={ref}
        className={clsx("relative h-full border-2 border-line", radius, surfaceClassName)}
        initial={false}
        whileHover={{ x: dist(level, -1) * lift, y: dist(level, -2) * lift }}
        whileTap={{ x: shadow * lift, y: shadow * lift }}
        transition={tx(level, SPRING.ui)}
        {...rest}
      >
        {children}
      </motion.div>
    </div>
  );
});
