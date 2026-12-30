"use client";
import { create } from "zustand";
import type { ReactNode } from "react";
import type { ISODate } from "@/lib/types";
import type { CharmId } from "@/lib/presets/charms";

export interface Toast {
  id: number;
  message: ReactNode;
  undo?: () => void;
  kind?: "info" | "delete" | "charm";
  charm?: CharmId;
}

/** Ephemeral UI state (not persisted). */
interface UIState {
  selectedDate: ISODate | null; // null = follow today
  quickAddOpen: boolean;
  quickAddSeed: string;
  editLayout: boolean;
  moreOpen: boolean;
  toasts: Toast[];
  /** Bumped when a charm drops into the box, so the rail icon can bounce. */
  charmDrop: number;
  confettiKey: number;
  sproutField: number;
  beeKey: number;
  /** The guided app tour is showing. */
  tourOpen: boolean;
  setTourOpen: (v: boolean) => void;
  setSelectedDate: (d: ISODate | null) => void;
  openQuickAdd: (seed?: string) => void;
  closeQuickAdd: () => void;
  setEditLayout: (v: boolean) => void;
  setMoreOpen: (v: boolean) => void;
  toast: (t: Omit<Toast, "id">) => void;
  dismiss: (id: number) => void;
  dropCharm: () => void;
  fireConfetti: () => void;
  fireSproutField: () => void;
  fireBee: () => void;
}

let seq = 0;
export const useUI = create<UIState>((set) => ({
  selectedDate: null,
  quickAddOpen: false,
  quickAddSeed: "",
  editLayout: false,
  moreOpen: false,
  tourOpen: false,
  setTourOpen: (v) => set({ tourOpen: v, moreOpen: false, quickAddOpen: false }),
  toasts: [],
  charmDrop: 0,
  confettiKey: 0,
  sproutField: 0,
  beeKey: 0,
  setSelectedDate: (d) => set({ selectedDate: d }),
  openQuickAdd: (seed = "") => set({ quickAddOpen: true, quickAddSeed: seed }),
  closeQuickAdd: () => set({ quickAddOpen: false }),
  setEditLayout: (v) => set({ editLayout: v }),
  setMoreOpen: (v) => set({ moreOpen: v }),
  toast: (t) => {
    const id = ++seq;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { ...t, id }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), t.undo ? 6000 : 3800);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
  dropCharm: () => set((s) => ({ charmDrop: s.charmDrop + 1 })),
  fireConfetti: () => set((s) => ({ confettiKey: s.confettiKey + 1 })),
  fireSproutField: () => set((s) => ({ sproutField: s.sproutField + 1 })),
  fireBee: () => set((s) => ({ beeKey: s.beeKey + 1 })),
}));

/** Show a delete toast with undo. Pass the Restore returned by a store delete. */
export function toastDeleted(label: string, restore: () => void) {
  useUI.getState().toast({ message: `“${label}” moved to the recycle bin`, undo: restore, kind: "delete" });
}
