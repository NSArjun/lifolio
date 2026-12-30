import type { ColorKey } from "@/lib/types";
import { BG_SOFT } from "./colors";

/** Soft chip colours for holiday / festival / special-date labels in the planner. */
export function labelChip(kind: string, color: ColorKey): string {
  if (kind === "holiday") return "bg-coral/30 text-coral-deep border-coral-deep/30";
  if (kind === "festival") return "bg-butter/40 text-ink border-butter-deep/50";
  return `${BG_SOFT[color]} text-ink border-line/30`;
}
