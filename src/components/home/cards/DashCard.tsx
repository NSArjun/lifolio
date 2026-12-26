import clsx from "clsx";
import type { ReactNode } from "react";
import type { CardId, ColorKey } from "@/lib/types";
import { DecoShape, type DecoVariant } from "@/components/ui/DecoShape";

/** Dashboard card shell: outline, hard shadow, optional corner deco, anchor id. */
export function DashCard({ id, title, icon, action, children, deco, tint, className }: {
  id: CardId;
  title?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  deco?: { variant: DecoVariant; color: ColorKey; corner?: "tr" | "br" | "bl" | "tl" };
  tint?: string;
  className?: string;
}) {
  return (
    <section id={`card-${id}`} aria-label={typeof title === "string" ? title : undefined} className={clsx("relative h-full overflow-hidden rounded-card border-2 border-line p-5 shadow-hard", tint ?? "bg-card", className)}>
      {deco && <DecoShape variant={deco.variant} color={deco.color} corner={deco.corner ?? "br"} size={110} />}
      <div className="relative flex h-full flex-col">
        {(title || action) && (
          <header className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold leading-tight">{icon}{title}</h2>
            {action}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
