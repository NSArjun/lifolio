"use client";
import clsx from "clsx";
import type { ReactNode } from "react";
import type { ColorKey } from "@/lib/types";
import { AppIcon } from "@/lib/icons";
import { BG } from "@/lib/theme/colors";

export interface PickItem { key: string; name: string; icon: string; color: ColorKey; meta: string; suggested?: boolean }

/** Grid of selectable preset tiles. */
export function PresetPicker({ items, selected, onToggle, footer }: { items: PickItem[]; selected: string[]; onToggle: (key: string) => void; footer?: ReactNode }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {items.map((it) => {
          const on = selected.includes(it.key);
          return (
            <button
              key={it.key}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(it.key)}
              className={clsx("flex items-center gap-3 rounded-2xl border-2 border-line p-3 text-left transition-transform", on ? "bg-paper shadow-hard-sm -translate-y-0.5" : "bg-paper/60 hover:-translate-y-0.5")}
            >
              <span className={clsx("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-line on-pastel", BG[it.color])}>
                <AppIcon icon={it.icon} size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{it.name}</span>
                <span className="block truncate text-xs text-muted">{it.meta}{it.suggested ? " · suggested" : ""}</span>
              </span>
              <span className={clsx("flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] border-2 border-line text-sm font-black", on ? clsx(BG[it.color], "on-pastel") : "")}>{on ? "✓" : ""}</span>
            </button>
          );
        })}
      </div>
      {footer}
    </div>
  );
}
