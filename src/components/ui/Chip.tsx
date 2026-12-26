import clsx from "clsx";
import type { HTMLAttributes, ReactNode } from "react";
import type { ColorKey } from "@/lib/types";
import { BG, BG_SOFT } from "@/lib/theme/colors";

interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  color?: ColorKey;
  soft?: boolean;
  icon?: ReactNode;
  size?: "xs" | "sm";
}

/** Tiny meta pill: ⏱ 9:30 · 10 min */
export function Chip({ color, soft, icon, size = "sm", className, children, ...rest }: ChipProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full border-2 border-line font-semibold",
        size === "xs" ? "px-1.5 py-0 text-[11px]" : "px-2.5 py-0.5 text-xs",
        color ? clsx(soft ? BG_SOFT[color] : BG[color], soft ? "text-ink" : "on-pastel") : "bg-paper text-ink",
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </span>
  );
}

/** Clickable chip with a 2px hard shadow (hero summary, filters). */
export function ChipButton({ color, icon, active, className, children, ...rest }: { color?: ColorKey; icon?: ReactNode; active?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={clsx(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-line px-3 py-1 text-sm font-semibold shadow-hard-sm transition-transform duration-150 hover:-translate-y-px active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        color ? clsx(BG[color], "on-pastel") : active ? "bg-ink text-cream" : "bg-paper text-ink",
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
