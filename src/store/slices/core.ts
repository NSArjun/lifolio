import type { Breakpoint, LayoutItem, Profile, Settings } from "@/lib/types";
import type { CharmId } from "@/lib/presets/charms";
import { DEFAULT_LAYOUT, initialData, type DataState } from "../defaults";
import { migrate, SCHEMA_VERSION } from "../migrations";
import { stamp, type Slice } from "../types";
import type { EasterEggState } from "@/lib/types";

export interface CoreActions {
  setProfile: (patch: Partial<Profile>) => void;
  setSettings: (patch: Partial<Settings>) => void;
  setLayout: (bp: Breakpoint, items: LayoutItem[]) => void;
  resetLayout: (bp: Breakpoint) => void;
  /** Returns true if the charm was newly unlocked. */
  unlockCharm: (id: CharmId) => boolean;
  setEggs: (patch: Partial<EasterEggState>) => void;
  replaceAll: (data: DataState) => void;
  importData: (json: unknown) => { ok: true } | { ok: false; error: string };
  resetAll: () => void;
}

export const createCore: Slice<CoreActions> = (set, get) => ({
  setProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch }, ...stamp() })),
  setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch }, ...stamp() })),
  setLayout: (bp, items) => set((s) => ({ settings: { ...s.settings, layout: { ...s.settings.layout, [bp]: items } }, ...stamp() })),
  resetLayout: (bp) =>
    set((s) => ({ settings: { ...s.settings, layout: { ...s.settings.layout, [bp]: structuredClone(DEFAULT_LAYOUT[bp]) } }, ...stamp() })),
  unlockCharm: (id) => {
    if (get().charms[id]) return false;
    set((s) => ({ charms: { ...s.charms, [id]: new Date().toISOString() }, ...stamp() }));
    return true;
  },
  setEggs: (patch) => set((s) => ({ eggs: { ...s.eggs, ...patch } })),
  replaceAll: (data) => set({ ...data, ...stamp() }),
  importData: (json) => {
    try {
      const obj = json as { version?: number; state?: unknown };
      if (!obj || typeof obj !== "object" || !("state" in obj)) return { ok: false, error: "This doesn't look like a Lifolio export." };
      const state = migrate(obj.state, obj.version ?? SCHEMA_VERSION);
      set({ ...state, ...stamp() });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : "Import failed." };
    }
  },
  resetAll: () => set({ ...initialData(), ...stamp() }),
});
