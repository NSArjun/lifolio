import clsx from "clsx";
import type { ColorKey } from "@/lib/types";
import { cssColor } from "@/lib/theme/colors";

export type DecoVariant = "blob" | "starburst" | "heart" | "triangle" | "wave";

const PATHS: Record<DecoVariant, string> = {
  blob: "M62 8c20 2 34 18 32 40s-14 42-38 44S8 78 6 56 14 14 36 9c9-2 18-2 26-1z",
  starburst:
    "M50 2l10 22 22-10-8 23 24 7-21 12 15 19-24-1 2 24-19-14-13 20-6-23-23 7 9-22-21-12 23-6-7-23 22 10z",
  heart: "M50 88C22 68 6 52 8 32c2-16 16-24 28-20 7 2 11 8 14 13 3-6 8-11 15-13 13-3 27 6 27 22 0 20-18 36-42 54z",
  triangle: "M50 8c4 0 7 2 9 6l34 62c4 8-1 16-10 16H17c-9 0-14-8-10-16l34-62c2-4 5-6 9-6z",
  wave: "M0 40c12-14 24-14 36 0s24 14 36 0 24-14 28-8v68H0z",
};

const CORNER = {
  tr: "-right-6 -top-6",
  br: "-right-6 -bottom-8",
  bl: "-left-6 -bottom-8",
  tl: "-left-6 -top-6",
};

/** Large decorative shape clipped into a card corner, drawn in the deep tone. */
export function DecoShape({ variant, color, corner = "br", size = 120, className }: { variant: DecoVariant; color: ColorKey; corner?: keyof typeof CORNER; size?: number; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={clsx("pointer-events-none absolute", CORNER[corner], className)}
    >
      <path d={PATHS[variant]} fill={cssColor(color, true, 0.55)} stroke="rgb(var(--line))" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
