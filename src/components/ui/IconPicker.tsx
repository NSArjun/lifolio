"use client";
import clsx from "clsx";
import { useState } from "react";
import { AppIcon, EMOJI_CHOICES, ICON_NAMES } from "@/lib/icons";

/** Pick a lucide icon or an emoji (or type any emoji). */
export function IconPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [tab, setTab] = useState<"icons" | "emoji">(ICON_NAMES.includes(value) || !value ? "icons" : "emoji");
  const [q, setQ] = useState("");
  const names = ICON_NAMES.filter((n) => n.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="rounded-2xl border-2 border-line bg-paper p-2">
      <div className="mb-2 flex items-center gap-2">
        {(["icons", "emoji"] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={clsx("rounded-full border-2 border-line px-3 py-0.5 text-xs font-bold capitalize", tab === t ? "bg-ink text-cream" : "")}>
            {t}
          </button>
        ))}
        {tab === "icons" ? (
          <input aria-label="Search icons" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="input h-7 flex-1 py-0 text-sm" />
        ) : (
          <input aria-label="Type an emoji" maxLength={4} placeholder="or type one" onChange={(e) => e.target.value.trim() && onChange(e.target.value.trim())} className="input h-7 w-28 py-0 text-sm" />
        )}
      </div>
      <div className="grid max-h-36 grid-cols-8 gap-1 overflow-y-auto sm:grid-cols-10">
        {(tab === "icons" ? names : EMOJI_CHOICES).map((n) => (
          <button
            key={n}
            type="button"
            aria-label={n}
            aria-pressed={value === n}
            onClick={() => onChange(n)}
            className={clsx("flex h-8 w-8 items-center justify-center rounded-lg border-2", value === n ? "border-line bg-butter on-pastel" : "border-transparent hover:border-line")}
          >
            <AppIcon icon={n} size={16} />
          </button>
        ))}
      </div>
    </div>
  );
}
