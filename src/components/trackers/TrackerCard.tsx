"use client";
import clsx from "clsx";
import { Archive, ArchiveRestore, BarChart3, Pencil, Pin, PinOff, Trash2 } from "lucide-react";
import { useState } from "react";
import type { ISODate, Tracker } from "@/lib/types";
import { useStore } from "@/store";
import { toastDeleted } from "@/store/ui";
import { AppIcon } from "@/lib/icons";
import { BG } from "@/lib/theme/colors";
import { isTargetHit, isTrackerDue } from "@/lib/selectors";
import { Chip } from "@/components/ui/Chip";
import { TrackerWidget } from "./TrackerWidget";
import { TrackerHistory } from "./TrackerHistory";
import { TYPE_INFO } from "./TrackerBuilder";

const iconBtn = "rounded-full border-2 border-transparent p-1.5 hover:border-line";

export function TrackerCard({ tracker, today, onEdit }: { tracker: Tracker; today: ISODate; onEdit: () => void }) {
  const [open, setOpen] = useState(false);
  const value = useStore((s) => s.trackerEntries[tracker.id]?.[today]);
  const { updateTracker, deleteTracker } = useStore.getState();
  const hit = isTargetHit(tracker, value);
  const due = isTrackerDue(tracker, today);

  return (
    <article className={clsx("relative rounded-card border-2 border-line bg-card p-5 shadow-hard", tracker.archived && "opacity-70")}>
      <header className="mb-4 flex items-start gap-3">
        <span className={clsx("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-line on-pastel", BG[tracker.color])}>
          <AppIcon icon={tracker.icon} size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-xl font-extrabold">{tracker.name}</h2>
          <div className="mt-0.5 flex flex-wrap gap-1">
            <Chip size="xs">{TYPE_INFO[tracker.type].label}</Chip>
            {tracker.target !== undefined && <Chip size="xs">{tracker.direction === "lower" ? "≤" : "≥"} {tracker.target} {tracker.unit}</Chip>}
            {hit && <Chip size="xs" color="mint">✓ on target</Chip>}
            {!due && <Chip size="xs">rest day</Chip>}
          </div>
        </div>
        <div className="flex shrink-0">
          <button type="button" className={iconBtn} aria-label={tracker.pinned ? "Unpin from dashboard" : "Pin to dashboard"} aria-pressed={tracker.pinned} onClick={() => updateTracker(tracker.id, { pinned: !tracker.pinned })}>
            {tracker.pinned ? <Pin size={16} /> : <PinOff size={16} />}
          </button>
          <button type="button" className={iconBtn} aria-label="Edit tracker" onClick={onEdit}><Pencil size={16} /></button>
        </div>
      </header>
      {!tracker.archived && <TrackerWidget tracker={tracker} date={today} />}
      <footer className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-line/25 pt-3">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="pill bg-paper text-xs">
          <BarChart3 size={14} /> {open ? "Hide history" : "History"}
        </button>
        <label className="flex items-center gap-1.5 text-xs font-semibold">
          <input type="checkbox" className="h-4 w-4 accent-[rgb(var(--ink))]" checked={tracker.heroChip} onChange={(e) => updateTracker(tracker.id, { heroChip: e.target.checked })} /> Hero chip
        </label>
        <span className="flex-1" />
        <button type="button" className={iconBtn} aria-label={tracker.archived ? "Restore" : "Archive"} onClick={() => updateTracker(tracker.id, { archived: !tracker.archived })}>
          {tracker.archived ? <ArchiveRestore size={16} /> : <Archive size={16} />}
        </button>
        <button type="button" className={iconBtn} aria-label="Delete tracker" onClick={() => toastDeleted(tracker.name, deleteTracker(tracker.id))}><Trash2 size={16} /></button>
      </footer>
      {open && (
        <div className="mt-4">
          <TrackerHistory tracker={tracker} today={today} />
        </div>
      )}
    </article>
  );
}
