"use client";
import { useStore } from "@/store";
import { useUI } from "@/store/ui";
import { CHARMS, type CharmId } from "@/lib/presets/charms";

const eggsOn = () => useStore.getState().settings.easterEggs;

/** Unlock a charm and announce it with the "New charm!" toast + rail drop. */
export function unlockWithToast(id: CharmId): boolean {
  const fresh = useStore.getState().unlockCharm(id);
  if (fresh) {
    const def = CHARMS.find((c) => c.id === id);
    useUI.getState().toast({ message: <>New charm! <b>{def?.name}</b></>, kind: "charm", charm: id });
    useUI.getState().dropCharm();
  }
  return fresh;
}

// ---- Seven knocks on the logo ----
let clicks: number[] = [];
export function onLogoClick() {
  if (!eggsOn()) return;
  const now = Date.now();
  clicks = [...clicks.filter((t) => now - t < 3000), now];
  if (clicks.length >= 7) {
    clicks = [];
    useUI.getState().fireBee();
    setTimeout(() => unlockWithToast("bee"), 1600);
  }
}

// ---- Konami code ----
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
let konamiIdx = 0;
export function onKonamiKey(e: KeyboardEvent) {
  if (!eggsOn()) return;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  konamiIdx = key === KONAMI[konamiIdx] ? konamiIdx + 1 : key === KONAMI[0] ? 1 : 0;
  if (konamiIdx === KONAMI.length) {
    konamiIdx = 0;
    useUI.getState().fireSproutField();
  }
}

// ---- Quick Add "coffee" ----
export function brewCoffee(today: string) {
  if (!eggsOn()) return false;
  useStore.getState().setEggs({ coffeeDate: today });
  unlockWithToast("coffee");
  return true;
}

export const isNightOwlHour = (d: Date) => d.getHours() >= 0 && d.getHours() < 4;
