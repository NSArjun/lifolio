import type { Breakpoint, LayoutItem } from "@/lib/types";
import { DEFAULT_LAYOUT, DEFAULT_SETTINGS, initialData, type DataState } from "./defaults";
import { liveTrash } from "./trash";

export const SCHEMA_VERSION = 2;

type Loose = Record<string, unknown>;

/**
 * Versioned migrations. Each step receives the state as persisted at version
 * `n` and returns it shaped for `n + 1`. Add a new entry when the schema changes.
 */
const STEPS: Record<number, (s: Loose) => Loose> = {
  // v0 → v1: early builds stored the mood as a label string.
  0: (s) => {
    const dayLogs = (s.dayLogs ?? {}) as Record<string, Loose>;
    const labels = ["Rough", "Low", "Okay", "Good", "Glowing"];
    for (const d of Object.values(dayLogs)) if (typeof d.mood === "string") d.mood = Math.max(0, labels.indexOf(d.mood));
    return { ...s, dayLogs };
  },
  // v1 → v2: introduced easter-egg bookkeeping and per-breakpoint layouts.
  1: (s) => {
    const settings = (s.settings ?? {}) as Loose;
    if (Array.isArray(settings.layout)) settings.layout = { desktop: settings.layout, mobile: DEFAULT_LAYOUT.mobile };
    return { ...s, settings, eggs: s.eggs ?? { completionCelebrated: [], streakFlameSeen: {} } };
  },
};

/** Ensure every dashboard card exists exactly once in a stored layout. */
function repairLayout(items: LayoutItem[] | undefined, bp: Breakpoint): LayoutItem[] {
  const defaults = DEFAULT_LAYOUT[bp];
  if (!Array.isArray(items)) return structuredClone(defaults);
  const seen = new Set<string>();
  const kept = items.filter((i) => defaults.some((d) => d.id === i.id) && !seen.has(i.id) && seen.add(i.id));
  return [...kept, ...defaults.filter((d) => !seen.has(d.id))];
}

export function migrate(persisted: unknown, fromVersion: number): DataState {
  let s = (persisted ?? {}) as Loose;
  for (let v = fromVersion; v < SCHEMA_VERSION; v++) s = STEPS[v]?.(s) ?? s;

  const base = initialData();
  const merged = { ...base, ...s } as DataState;
  merged.settings = { ...DEFAULT_SETTINGS, ...(s.settings as Loose) } as DataState["settings"];
  merged.settings.layout = {
    desktop: repairLayout(merged.settings.layout?.desktop, "desktop"),
    mobile: repairLayout(merged.settings.layout?.mobile, "mobile"),
  };
  merged.profile = { ...base.profile, ...(s.profile as Loose) };
  merged.eggs = { ...base.eggs, ...(s.eggs as Loose) };
  // Anything in the recycle bin longer than 30 days is gone for good.
  merged.trash = Array.isArray(s.trash) ? liveTrash(s.trash as DataState["trash"]) : [];
  return merged;
}
