import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import type { ColorKey } from "@/lib/types";
import type { DecoVariant } from "@/components/ui/DecoShape";

export function Section({ id, title, description, children, deco }: { id: string; title: string; description?: string; children: ReactNode; deco?: { variant: DecoVariant; color: ColorKey } }) {
  return (
    <Card as="section" id={id} className="scroll-mt-6" deco={deco ? { ...deco, corner: "tr" } : undefined}>
      <h2 className="font-display text-2xl font-extrabold">{title}</h2>
      {description && <p className="mb-4 mt-1 max-w-prose text-sm text-muted">{description}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </Card>
  );
}
