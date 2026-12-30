import type { Quote } from "@/lib/types";
import { uid } from "@/lib/id";
import { stamp, type Restore, type Slice } from "../types";
import { trashFromList } from "../trash";

export interface ContentActions {
  addQuote: (q: Pick<Quote, "text" | "author">) => string;
  updateQuote: (id: string, patch: Partial<Quote>) => void;
  deleteQuote: (id: string) => Restore;
  toggleFavoriteQuote: (id: string) => void;
  setIntentionPrompts: (list: string[]) => void;
  setJournalPrompts: (list: string[]) => void;
}

export const createContent: Slice<ContentActions> = (set, get) => ({
  addQuote: (q) => {
    const id = uid("q");
    set((s) => ({ quotes: [...s.quotes, { ...q, id, source: "mine" }], ...stamp() }));
    return id;
  },
  updateQuote: (id, patch) => set((s) => ({ quotes: s.quotes.map((q) => (q.id === id ? { ...q, ...patch } : q)), ...stamp() })),
  deleteQuote: (id) => trashFromList(get, set, "quotes", id),
  toggleFavoriteQuote: (id) =>
    set((s) => ({
      favoriteQuotes: s.favoriteQuotes.includes(id) ? s.favoriteQuotes.filter((x) => x !== id) : [...s.favoriteQuotes, id],
      ...stamp(),
    })),
  setIntentionPrompts: (list) => set({ intentionPrompts: list, ...stamp() }),
  setJournalPrompts: (list) => set({ journalPrompts: list, ...stamp() }),
});
