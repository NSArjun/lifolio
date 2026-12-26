"use client";
import Link from "next/link";
import clsx from "clsx";
import { motion } from "framer-motion";
import type { NavItem } from "@/lib/nav";
import { BG } from "@/lib/theme/colors";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { SPRING, tx } from "@/lib/motion";

/** Circular rail button with a tooltip label. Active = pastel circle with ink outline. */
export function RailButton({ item, active, badge }: { item: NavItem; active: boolean; badge?: React.ReactNode }) {
  const level = useAnimationLevel();
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-label={item.label}
      aria-current={active ? "page" : undefined}
      className="group relative flex h-12 w-12 items-center justify-center rounded-full focus-visible:outline-cream"
    >
      {active && (
        <motion.span
          layoutId="rail-active"
          className={clsx("absolute inset-0 rounded-full border-2 border-cream", BG[item.color])}
          transition={tx(level, SPRING.ui)}
        />
      )}
      <Icon
        size={21}
        strokeWidth={2.25}
        className={clsx("relative transition-transform duration-150 group-hover:scale-110", active ? "text-onpastel" : "text-onrail")}
      />
      {badge}
      <span
        role="tooltip"
        className="pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-full border-2 border-line bg-paper px-3 py-1 text-xs font-bold text-ink opacity-0 shadow-hard-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {item.label}
      </span>
    </Link>
  );
}
