import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand";
import { TAGLINE } from "@/lib/brand";

/** Friendly empty state: sprout mark, a handwritten line, the tagline. */
export function EmptyState({ title, line, action }: { title: string; line: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border-2 border-dashed border-line bg-paper/60 px-6 py-12 text-center">
      <LogoMark size={56} />
      <h2 className="font-display text-2xl font-extrabold">{title}</h2>
      <p className="max-w-sm text-hand text-2xl text-muted">{line}</p>
      {action}
      <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted">{TAGLINE}</p>
    </div>
  );
}
