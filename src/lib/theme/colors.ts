import type { ColorKey } from "@/lib/types";

// Static class maps so Tailwind can see every class at build time.
export const BG: Record<ColorKey, string> = {
  butter: "bg-butter", bubblegum: "bg-bubblegum", sky: "bg-sky", sage: "bg-sage", coral: "bg-coral", mint: "bg-mint",
};
export const BG_DEEP: Record<ColorKey, string> = {
  butter: "bg-butter-deep", bubblegum: "bg-bubblegum-deep", sky: "bg-sky-deep", sage: "bg-sage-deep", coral: "bg-coral-deep", mint: "bg-mint-deep",
};
export const BG_SOFT: Record<ColorKey, string> = {
  butter: "bg-butter/35", bubblegum: "bg-bubblegum/35", sky: "bg-sky/35", sage: "bg-sage/35", coral: "bg-coral/35", mint: "bg-mint/35",
};
export const TEXT_DEEP: Record<ColorKey, string> = {
  butter: "text-butter-deep", bubblegum: "text-bubblegum-deep", sky: "text-sky-deep", sage: "text-sage-deep", coral: "text-coral-deep", mint: "text-mint-deep",
};
export const FILL_DEEP: Record<ColorKey, string> = {
  butter: "fill-butter-deep", bubblegum: "fill-bubblegum-deep", sky: "fill-sky-deep", sage: "fill-sage-deep", coral: "fill-coral-deep", mint: "fill-mint-deep",
};

/** CSS color string from a token (for SVG fills / inline styles). */
export const cssColor = (k: ColorKey, deep = false, alpha = 1) => `rgb(var(--${k}${deep ? "-deep" : ""}) / ${alpha})`;
export const INK = "rgb(var(--ink))";
export const LINE = "rgb(var(--line))";
export const ONPASTEL = "rgb(var(--onpastel))";
export const PAPER = "rgb(var(--paper))";
export const CARD = "rgb(var(--card))";
