"use client";
import { Compass } from "lucide-react";
import type { StepProps } from "./draft";

export function StepDone({ draft }: StepProps) {
  const rows = [
    ["Habits", draft.habits.length ? draft.habits.map((h) => h.name).join(", ") : "None yet"],
    ["Trackers", draft.trackers.length ? draft.trackers.map((t) => t.name).join(", ") : "None yet"],
    ["Goals", draft.goals.length ? draft.goals.map((g) => g.title).join(", ") : "None yet"],
    ["Focus", draft.focusAreas.length ? draft.focusAreas.join(", ") : "Open to anything"],
  ];
  return (
    <div className="space-y-5">
      <dl className="divide-y-2 divide-dashed divide-line/20 rounded-2xl border-2 border-line bg-paper">
        {rows.map(([k, v]) => (
          <div key={k} className="flex gap-3 px-4 py-2.5">
            <dt className="w-20 shrink-0 text-xs font-bold uppercase tracking-wider text-muted">{k}</dt>
            <dd className="min-w-0 text-sm font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-start gap-3 rounded-2xl border-2 border-line bg-sky/40 p-4">
        <Compass className="mt-0.5 shrink-0" size={20} />
        <p className="text-sm"><b>Want a quick tour?</b> Six short stops show you where everything lives. You can skip it now and replay it any time from Settings.</p>
      </div>
    </div>
  );
}
