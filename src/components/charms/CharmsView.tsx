"use client";
import clsx from "clsx";
import { format } from "date-fns";
import { useState } from "react";
import { useStore } from "@/store";
import { CHARMS, type CharmId } from "@/lib/presets/charms";
import { PageHeader } from "@/components/shell/PageHeader";
import { CharmArt } from "@/components/art/CharmArt";
import { ProgressBar } from "@/components/ui/ProgressRing";

const TINTS = ["bg-butter/40", "bg-sky/40", "bg-bubblegum/40", "bg-sage/40", "bg-coral/40", "bg-mint/40"];

/** The Charm Box: earned charms in colour, the rest as silhouettes with a hint. */
export function CharmsView() {
  const charms = useStore((s) => s.charms);
  const eggs = useStore((s) => s.settings.easterEggs);
  const [wiggle, setWiggle] = useState<CharmId | null>(null);
  const list = CHARMS.filter((c) => eggs || !c.secret || charms[c.id]);
  const got = list.filter((c) => charms[c.id]).length;

  return (
    <>
      <PageHeader title="Charm Box" subtitle="Little keepsakes for the things you keep doing. Some are hiding." />
      <div className="mb-6 max-w-md">
        <p className="mb-1 text-sm font-bold">{got} of {list.length} collected</p>
        <ProgressBar value={list.length ? got / list.length : 0} color="coral" label="Charms collected" />
      </div>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((c, i) => {
          const at = charms[c.id];
          return (
            <li key={c.id}>
              <button type="button" onClick={() => at && setWiggle(c.id)} onAnimationEnd={() => setWiggle(null)} disabled={!at}
                aria-label={at ? `${c.name}, earned ${format(new Date(at), "MMMM d, yyyy")}` : `Locked charm. Hint: ${c.hint}`}
                className={clsx("flex h-full w-full flex-col items-center rounded-card border-2 border-line p-5 text-center shadow-hard",
                  at ? TINTS[i % TINTS.length] : "border-dashed bg-card", at && "transition-transform hover:-translate-y-1")}>
                <span className={clsx("mb-3 grid h-24 w-24 place-items-center rounded-full border-2 border-line bg-paper", !at && "border-dashed", wiggle === c.id && "charm-jiggle")}>
                  <CharmArt id={c.id} size={68} locked={!at} />
                </span>
                <span className="font-display text-lg font-extrabold">{at ? c.name : c.secret ? "???" : c.name}</span>
                <span className={clsx("mt-1 text-sm", at ? "font-semibold" : "font-hand text-lg leading-6 text-muted")}>
                  {at ? `Found ${format(new Date(at), "MMM d, yyyy")}` : c.hint}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
