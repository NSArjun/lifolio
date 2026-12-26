import type { DayLog, EnergyScale, ISODate, JournalEntry, MoodScale, ScrapbookItem } from "@/lib/types";
import { stamp, type Restore, type Slice } from "../types";

export interface DayActions {
  setDayLog: (iso: ISODate, patch: Partial<DayLog>) => void;
  setMoodScale: (m: MoodScale) => void;
  setEnergyScale: (e: EnergyScale) => void;
  saveJournal: (iso: ISODate, patch: { content: unknown; text: string }) => void;
  setScrapbook: (iso: ISODate, items: ScrapbookItem[]) => void;
  deleteJournal: (iso: ISODate) => Restore;
}

const blankEntry = (iso: ISODate): JournalEntry => {
  const now = new Date().toISOString();
  return { date: iso, content: null, text: "", scrapbook: [], createdAt: now, updatedAt: now };
};

export const createDay: Slice<DayActions> = (set, get) => ({
  setDayLog: (iso, patch) =>
    set((s) => {
      const next: DayLog = { ...(s.dayLogs[iso] ?? {}), ...patch };
      (Object.keys(next) as (keyof DayLog)[]).forEach((k) => next[k] === undefined && delete next[k]);
      return { dayLogs: { ...s.dayLogs, [iso]: next }, ...stamp() };
    }),
  setMoodScale: (m) => set({ moodScale: m, ...stamp() }),
  setEnergyScale: (e) => set({ energyScale: e, ...stamp() }),
  saveJournal: (iso, patch) =>
    set((s) => {
      const prev = s.journal[iso] ?? blankEntry(iso);
      return { journal: { ...s.journal, [iso]: { ...prev, ...patch, updatedAt: new Date().toISOString() } }, ...stamp() };
    }),
  setScrapbook: (iso, items) =>
    set((s) => {
      const prev = s.journal[iso] ?? blankEntry(iso);
      return { journal: { ...s.journal, [iso]: { ...prev, scrapbook: items, updatedAt: new Date().toISOString() } }, ...stamp() };
    }),
  deleteJournal: (iso) => {
    const entry = get().journal[iso];
    if (!entry) return () => {};
    const { [iso]: _removed, ...rest } = get().journal;
    set({ journal: rest, ...stamp() });
    return () => set((s) => ({ journal: { ...s.journal, [iso]: entry }, ...stamp() }));
  },
});
