"use client";
import { Plus } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/shell/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useStore } from "@/store";
import { useToday } from "@/lib/hooks/useNow";
import { TRACKER_PRESETS } from "@/lib/presets/trackers";
import type { Tracker } from "@/lib/types";
import { TrackerBuilder } from "./TrackerBuilder";
import { TrackerCard } from "./TrackerCard";

export function TrackersView() {
  const trackers = useStore((s) => s.trackers);
  const addTracker = useStore((s) => s.addTracker);
  const today = useToday();
  const [builder, setBuilder] = useState<{ open: boolean; editing?: Tracker }>({ open: false });
  const active = trackers.filter((t) => !t.archived).sort((a, b) => a.order - b.order);
  const archived = trackers.filter((t) => t.archived);
  const unused = TRACKER_PRESETS.filter((p) => !trackers.some((t) => t.name === p.name));
  const edit = (t: Tracker) => setBuilder({ open: true, editing: t });

  return (
    <>
      <PageHeader title="Trackers" subtitle="Track anything, any way you like. Water is just one idea.">
        <Button variant="ink" icon={<Plus size={16} />} onClick={() => setBuilder({ open: true })}>New tracker</Button>
      </PageHeader>
      {!active.length ? (
        <EmptyState title="Nothing tracked yet" line="Start with a preset below or build your own from scratch." />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {active.map((t) => <TrackerCard key={t.id} tracker={t} today={today} onEdit={() => edit(t)} />)}
        </div>
      )}
      {unused.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 font-display text-xl font-extrabold">Presets</h2>
          <div className="flex flex-wrap gap-2">
            {unused.map((p) => (
              <Button key={p.name} size="sm" icon={<Plus size={14} />} onClick={() => addTracker(p)}>{p.name}</Button>
            ))}
          </div>
        </section>
      )}
      {archived.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 font-display text-xl font-extrabold">Archived</h2>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {archived.map((t) => <TrackerCard key={t.id} tracker={t} today={today} onEdit={() => edit(t)} />)}
          </div>
        </section>
      )}
      <TrackerBuilder open={builder.open} editing={builder.editing} onClose={() => setBuilder({ open: false })} />
    </>
  );
}
