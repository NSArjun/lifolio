import clsx from "clsx";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { ColorKey } from "@/lib/types";
import { BG } from "@/lib/theme/colors";

type Variant = "ink" | "paper" | "ghost" | "accent" | ColorKey;
type Size = "sm" | "md" | "lg" | "icon" | "icon-sm";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  shadow?: 0 | 2 | 3;
}

const SIZE: Record<Size, string> = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
  icon: "h-10 w-10 justify-center",
  "icon-sm": "h-8 w-8 justify-center",
};

const face = (v: Variant) => {
  if (v === "ink") return "bg-ink text-cream";
  if (v === "paper") return "bg-paper text-ink";
  if (v === "ghost") return "bg-transparent text-ink border-transparent";
  if (v === "accent") return "bg-accent on-pastel";
  return clsx(BG[v], "on-pastel");
};

/**
 * Pill button with a hard offset shadow. Hover lifts the face, press pushes it
 * flat into the shadow (pure CSS transforms; animation level handled globally).
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "paper", size = "md", icon, shadow = 2, className, children, disabled, type = "button", ...rest },
  ref,
) {
  const ghost = variant === "ghost";
  const s = ghost ? 0 : shadow;
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      className={clsx("group relative inline-flex shrink-0 select-none self-center rounded-full disabled:cursor-not-allowed disabled:opacity-50", className)}
      {...rest}
    >
      {s > 0 && <span aria-hidden className="absolute inset-0 rounded-full bg-[rgb(var(--shadow))]" style={{ transform: `translate(${s}px, ${s}px)` }} />}
      <span
        className={clsx(
          "relative inline-flex w-full items-center rounded-full border-2 border-line font-semibold transition-transform duration-150 ease-out",
          !disabled && s > 0 && "group-hover:-translate-x-px group-hover:-translate-y-px group-active:translate-x-[var(--p)] group-active:translate-y-[var(--p)]",
          !disabled && ghost && "group-hover:bg-ink/5",
          SIZE[size],
          face(variant),
        )}
        style={{ ["--p" as string]: `${s}px` }}
      >
        {icon}
        {children}
      </span>
    </button>
  );
});
