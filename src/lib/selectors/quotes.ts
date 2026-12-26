import type { ISODate, Quote, QuoteSource } from "@/lib/types";

/** Stable 32-bit FNV-1a hash, so quote-of-the-day survives reloads. */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function getQuotePool(all: Quote[], sources: QuoteSource[], favorites: string[]): Quote[] {
  if (sources.includes("favorites")) {
    const favs = all.filter((q) => favorites.includes(q.id));
    if (favs.length) return favs;
  }
  const pool = all.filter((q) => sources.includes(q.source));
  return pool.length ? pool : all;
}

/** Deterministic quote for a date from a pool. Returns the pool index too. */
export function getQuoteOfDay(pool: Quote[], iso: ISODate): { quote: Quote | undefined; index: number } {
  if (!pool.length) return { quote: undefined, index: 0 };
  const index = hashString(`lifolio:${iso}`) % pool.length;
  return { quote: pool[index], index };
}

/** Deterministic pick from any list (prompts etc.). */
export const pickForDate = <T,>(list: T[], iso: ISODate, salt = ""): number =>
  list.length ? hashString(`${salt}:${iso}`) % list.length : 0;
