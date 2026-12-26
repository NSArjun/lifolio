"use client";
import clsx from "clsx";
import Link from "next/link";
import { Gauge } from "lucide-react";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { isTargetHit } from "@/lib/selectors";
import { AppIcon } from "@/lib/icons";
import { BG } from "@/lib/theme/colors";
import { TrackerWidget } from "@/components/trackers/TrackerWidget";
import { DashCard } from "./DashCard";

/** One compact widget per pinned tracker. */
export function TrackersCard({ date }: { date: ISODate }) {
  const all = useStore((s) => s.trackers);
  const trackers = all.filter((t) => t.pinned && !t.archived).sort((a, b) => a.order - b.order);
  const entries = useStore((s) => s.trackerEntries);
  return (
    <DashCard id="trackers" title="Trackers" icon={<Gauge size={18} />} action={<Link href="/trackers" className="text-sm font-bold underline underline-offset-2">Manage</Link>}>
      <div className="grid gap-4 sm:grid-cols-2">
        {trackers.map((t) => (
          <div key={t.id} className="rounded-2xl border-2 border-line bg-paper p-3">
            <p className="mb-2 flex items-center gap-2 text-sm font-bold">
              <span className={clsx("flex h-6 w-6 items-center justify-center rounded-lg border-2 border-line on-pastel", BG[t.color])}><AppIcon icon={t.icon} size={13} /></span>
              {t.name}
              {isTargetHit(t, entries[t.id]?.[date]) && <span className="ml-auto text-xs" aria-label="On target">✓</span>}
            </p>
            <TrackerWidget tracker={t} date={date} />
          </div>
        ))}
        {!trackers.length && <p className="text-hand text-xl text-muted">Pin trackers to see them here.</p>}
      </div>
    </DashCard>
  );
}
