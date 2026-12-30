"use client";
import Link from "next/link";
import clsx from "clsx";
import type { NavItem } from "@/lib/nav";

/** Rail icon with a hover label. The active one hands its icon to the rail's bubble. */
export function RailButton({ item, active, badge }: { item: NavItem; active: boolean; badge?: React.ReactNode }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-label={item.label}
      aria-current={active ? "page" : undefined}
      data-tour={`nav${item.href}`}
      className="group relative flex h-12 w-12 items-center justify-center rounded-full hover:bg-white/[0.07] focus-visible:outline-cream"
    >
      <Icon
        size={21}
        strokeWidth={2.1}
        className={clsx("relative transition duration-150 group-hover:scale-110", active ? "opacity-0" : "text-onrail/75 group-hover:text-onrail")}
      />
      {badge}
      <span
        role="tooltip"
        className={clsx("pointer-events-none absolute left-full z-50 whitespace-nowrap rounded-full border-2 border-line bg-paper px-3 py-1 text-xs font-bold text-ink opacity-0 shadow-hard-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100", active ? "ml-12" : "ml-3")}
      >
        {item.label}
      </span>
    </Link>
  );
}
