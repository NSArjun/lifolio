"use client";
import clsx from "clsx";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/store";
import { toastDeleted } from "@/store/ui";
import { HOLIDAY_REGIONS, holidaysFor } from "@/lib/presets/holidays";
import { COLOR_KEYS, type SpecialKind } from "@/lib/types";
import { BG } from "@/lib/theme/colors";
import { Field, Segmented } from "@/components/ui/Controls";
import { effectiveRegion } from "@/lib/selectors";
import { Button } from "@/components/ui/Button";
import { Section } from "./Section";

const KINDS: SpecialKind[] = ["birthday", "anniversary", "holiday", "custom"];

export function DatesSettings() {
  const s = useStore();
  const [label, setLabel] = useState("");
  const [date, setDate] = useState("");
  const [kind, setKind] = useState<SpecialKind>("birthday");
  const [recurring, setRecurring] = useState(true);
  const indian = s.settings.calendarStyle === "indian";
  const preview = holidaysFor(effectiveRegion(s.settings), s.settings.focusYear);
  const publicCount = preview.filter((h) => h.kind === "public").length;

  return (
    <Section id="dates" title="Holidays & special dates" description="Shown on your Planner and the 2027 overview." deco={{ variant: "starburst", color: "coral" }}>
      <div>
        <span className="label">Calendar style</span>
        <Segmented label="Calendar style" size="sm" value={s.settings.calendarStyle} onChange={(v) => s.setSettings({ calendarStyle: v })}
          options={[{ value: "indian", label: "🇮🇳 Indian" }, { value: "standard", label: "Standard" }]} />
        <span className="mt-1 block text-xs text-muted">{indian ? "Saturdays and Sundays marked as days off, plus India's gazetted holidays and major festivals (softly tinted)." : "Pick any region's holidays. Weekends aren't marked."}</span>
      </div>
      {!indian && (
        <Field label="Holiday region">
          <select className="input max-w-xs" value={s.settings.holidayRegion} onChange={(e) => s.setSettings({ holidayRegion: e.target.value })}>
            {HOLIDAY_REGIONS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </Field>
      )}
      {preview.length > 0 && (
        <p className="text-xs text-muted">
          {indian ? `${publicCount} gazetted holidays and ${preview.length - publicCount} festivals` : `${preview.length} holidays`} in {s.settings.focusYear}, e.g. {preview.filter((h) => h.kind === "public").slice(0, 3).map((h) => h.label).join(", ")}…
        </p>
      )}

      <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => {
        e.preventDefault();
        if (!label.trim() || !date) return;
        s.addSpecialDate({ label: label.trim(), date: recurring ? date.slice(5) : date, kind, recurring, color: COLOR_KEYS[s.specialDates.length % 6] });
        setLabel(""); setDate("");
      }}>
        <Field label="Label"><input className="input w-48" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Jo's birthday" /></Field>
        <Field label="Date"><input type="date" className="input w-44" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        <Field label="Kind">
          <select className="input w-36 capitalize" value={kind} onChange={(e) => setKind(e.target.value as SpecialKind)}>{KINDS.map((k) => <option key={k} value={k}>{k}</option>)}</select>
        </Field>
        <label className="mb-2 flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={recurring} onChange={(e) => setRecurring(e.target.checked)} className="h-4 w-4 accent-[rgb(var(--ink))]" /> Every year</label>
        <Button type="submit" variant="ink" icon={<Plus size={15} />}>Add</Button>
      </form>

      <ul className="flex flex-wrap gap-2">
        {s.specialDates.map((d) => (
          <li key={d.id} className={clsx("pill on-pastel", BG[d.color])}>
            <span className="font-bold">{d.label}</span>
            <span className="text-xs opacity-80">{d.recurring ? `every ${new Date(2027, Number(d.date.slice(0, 2)) - 1, Number(d.date.slice(3))).toLocaleString("en", { month: "short", day: "numeric" })}` : d.date}</span>
            <button type="button" aria-label={`Delete ${d.label}`} onClick={() => toastDeleted(d.label, s.deleteSpecialDate(d.id))}><Trash2 size={13} /></button>
          </li>
        ))}
      </ul>
    </Section>
  );
}
