import clsx from "clsx";
import type { HTMLAttributes, ReactNode } from "react";
import type { ColorKey } from "@/lib/types";
import { BG } from "@/lib/theme/colors";
import { DecoShape, type DecoVariant } from "./DecoShape";

interface CardProps extends HTMLAttributes<HTMLElement> {
  tint?: ColorKey;
  deco?: { variant: DecoVariant; color: ColorKey; corner?: "tr" | "br" | "bl" | "tl" };
  as?: "section" | "div" | "article";
  padded?: boolean;
}

/** Static surface: 2px ink outline, 22px radius, hard 4px shadow. */
export function Card({ tint, deco, as: Tag = "section", padded = true, className, children, ...rest }: CardProps) {
  return (
    <Tag
      className={clsx(
        "relative overflow-hidden rounded-card border-2 border-line shadow-hard",
        tint ? clsx(BG[tint], "on-pastel") : "bg-card",
        padded && "p-5",
        className,
      )}
      {...rest}
    >
      {deco && <DecoShape variant={deco.variant} color={deco.color} corner={deco.corner} />}
      <div className="relative">{children}</div>
    </Tag>
  );
}

export function CardHeader({ title, icon, action, className }: { title: ReactNode; icon?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={clsx("mb-3 flex items-center justify-between gap-2", className)}>
      <h2 className="flex items-center gap-2 font-display text-lg font-extrabold leading-tight">
        {icon}
        {title}
      </h2>
      {action}
    </div>
  );
}
