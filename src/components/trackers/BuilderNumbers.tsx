"use client";
import { Field, Segmented } from "@/components/ui/Controls";
import type { TrackerDraft } from "./TrackerBuilder";

const num = (s: string) => (s.trim() === "" || Number.isNaN(Number(s)) ? undefined : Number(s));

/** Type-specific fields: unit, range, step, labels, tags, target, direction. */
export function BuilderNumbers({ d, up }: { d: TrackerDraft; up: (p: Partial<TrackerDraft>) => void }) {
  const numeric = d.type === "count" || d.type === "number" || d.type === "duration";
  const span = d.type === "scale" ? Math.max(2, (d.max ?? 5) - (d.min ?? 1) + 1) : 0;
  return (
    <div className="space-y-3">
      {numeric && (
        <div className="flex flex-wrap gap-3">
          {d.type !== "duration" && <Field label="Unit"><input className="input w-28" value={d.unit ?? ""} onChange={(e) => up({ unit: e.target.value })} placeholder="glasses" /></Field>}
          <Field label="Step"><input inputMode="decimal" className="input w-20" value={d.step ?? ""} onChange={(e) => up({ step: num(e.target.value) })} placeholder={d.type === "duration" ? "15" : "1"} /></Field>
          <Field label="Max (optional)"><input inputMode="decimal" className="input w-24" value={d.max ?? ""} onChange={(e) => up({ max: num(e.target.value) })} /></Field>
        </div>
      )}
      {d.type === "scale" && (
        <>
          <div className="flex gap-3">
            <Field label="From"><input type="number" className="input w-20" value={d.min ?? 1} onChange={(e) => up({ min: Number(e.target.value) })} /></Field>
            <Field label="To"><input type="number" className="input w-20" value={d.max ?? 5} min={(d.min ?? 1) + 1} max={(d.min ?? 1) + 9} onChange={(e) => up({ max: Math.min(Number(e.target.value), (d.min ?? 1) + 9) })} /></Field>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: span }, (_, i) => (
              <input key={i} aria-label={`Label ${i + 1}`} className="input h-8 w-24 text-sm" placeholder={String((d.min ?? 1) + i)} value={d.scaleLabels?.[i] ?? ""}
                onChange={(e) => up({ scaleLabels: Array.from({ length: span }, (_, j) => (j === i ? e.target.value : d.scaleLabels?.[j] ?? "")) })} />
            ))}
          </div>
        </>
      )}
      {d.type === "tags" && (
        <Field label="Tag options (comma separated)">
          <input className="input" value={(d.tagOptions ?? []).join(", ")} onChange={(e) => up({ tagOptions: e.target.value.split(",").map((t) => t.trim()).filter(Boolean) })} />
        </Field>
      )}
      {(numeric || d.type === "scale" || d.type === "time") && (
        <div className="flex flex-wrap items-end gap-3">
          {d.type !== "time" && <Field label="Daily target (optional)"><input inputMode="decimal" className="input w-28" value={d.target ?? ""} onChange={(e) => up({ target: num(e.target.value) })} /></Field>}
          <div><span className="label">Better when</span>
            <Segmented<"higher" | "lower"> size="sm" label="Direction" value={d.direction} onChange={(direction) => up({ direction })} options={[{ value: "higher", label: d.type === "time" ? "Later" : "Higher ↑" }, { value: "lower", label: d.type === "time" ? "Earlier" : "Lower ↓" }]} />
          </div>
        </div>
      )}
    </div>
  );
}
