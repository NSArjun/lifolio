/**
 * Splits the store into small sync records ("docs") and back.
 *
 *   settings, profile, …           one doc each              "settings"
 *   tasks, habits, goals, …        one doc per item          "tasks/<id>"
 *   (their order)                  one doc per list          "_order/tasks"
 *   journal, dayLogs, …            one doc per date or key   "journal/2027-01-04"
 *   habitLogs, trackerEntries      one doc per item and day  "habitLogs/<habitId>/2027-01-04"
 *
 * Small docs mean two devices editing different things never overwrite each
 * other; the same doc edited twice resolves last-write-wins in the engine.
 * Everything here is pure so it can be unit-tested.
 */
import { initialData, type DataState } from "@/store/defaults";

export const SINGLETONS = [
  "profile", "settings", "moodScale", "energyScale", "eggs", "charms", "favoriteQuotes", "intentionPrompts", "journalPrompts",
] as const;
export const LISTS = [
  "tasks", "categories", "specialDates", "habits", "trackers", "goals", "goalCategories", "vision", "quotes", "trash",
] as const;
export const MAPS = ["weeklyResets", "dayLogs", "journal"] as const;
export const NESTED = ["habitLogs", "trackerEntries"] as const;

type Singleton = (typeof SINGLETONS)[number];
type List = (typeof LISTS)[number];
type MapKey = (typeof MAPS)[number];
type Nested = (typeof NESTED)[number];

/** A record to send or apply. `data: null` means it was deleted. */
export interface DocChange { id: string; data: unknown | null }

type Item = { id: string };
type Loose = Record<string, unknown>;

const ORDER = "_order/";
const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);
const ids = (list: Item[]) => list.map((x) => x.id);
const sameIds = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Every doc for a state: used the first time a device syncs. */
export function docsOf(s: DataState): DocChange[] {
  const out: DocChange[] = [];
  for (const k of SINGLETONS) out.push({ id: k, data: s[k] });
  for (const k of LISTS) {
    const list = s[k] as unknown as Item[];
    for (const x of list) out.push({ id: `${k}/${x.id}`, data: x });
    out.push({ id: ORDER + k, data: ids(list) });
  }
  for (const k of MAPS) for (const [key, v] of Object.entries(s[k] as Loose)) out.push({ id: `${k}/${key}`, data: v });
  for (const k of NESTED)
    for (const [item, days] of Object.entries(s[k] as Record<string, Loose>))
      for (const [day, v] of Object.entries(days)) out.push({ id: `${k}/${item}/${day}`, data: v });
  return out;
}

/** The docs that changed between two states. The store replaces only what it edits, so most checks are a reference compare. */
export function diffState(prev: DataState, next: DataState): DocChange[] {
  const out: DocChange[] = [];
  for (const k of SINGLETONS) if (prev[k] !== next[k] && !same(prev[k], next[k])) out.push({ id: k, data: next[k] });

  for (const k of LISTS) {
    const a = prev[k] as unknown as Item[], b = next[k] as unknown as Item[];
    if (a === b) continue;
    const before = new Map(a.map((x) => [x.id, x]));
    for (const x of b) {
      const p = before.get(x.id);
      if (!p || (p !== x && !same(p, x))) out.push({ id: `${k}/${x.id}`, data: x });
      before.delete(x.id);
    }
    for (const id of before.keys()) out.push({ id: `${k}/${id}`, data: null });
    if (!sameIds(ids(a), ids(b))) out.push({ id: ORDER + k, data: ids(b) });
  }

  for (const k of MAPS) {
    const a = prev[k] as Loose, b = next[k] as Loose;
    if (a === b) continue;
    diffMap(a, b, (key, v) => out.push({ id: `${k}/${key}`, data: v }));
  }

  for (const k of NESTED) {
    const a = prev[k] as Record<string, Loose>, b = next[k] as Record<string, Loose>;
    if (a === b) continue;
    for (const item of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (a[item] === b[item]) continue;
      diffMap(a[item] ?? {}, b[item] ?? {}, (day, v) => out.push({ id: `${k}/${item}/${day}`, data: v }));
    }
  }
  return out;
}

function diffMap(a: Loose, b: Loose, emit: (key: string, v: unknown | null) => void) {
  for (const [key, v] of Object.entries(b)) if (!(key in a) || (a[key] !== v && !same(a[key], v))) emit(key, v);
  for (const key of Object.keys(a)) if (!(key in b)) emit(key, null);
}

/**
 * Apply docs from another device. Returns only the parts of the state that
 * changed (for `setState`), or null if nothing did.
 */
export function applyDocs(s: DataState, docs: DocChange[]): Partial<DataState> | null {
  const base = initialData();
  const patch: Loose = {};
  const lists = new Map<List, { items: Map<string, Item>; order: string[] }>();
  const list = (k: List) => {
    let l = lists.get(k);
    if (!l) {
      const cur = s[k] as unknown as Item[];
      l = { items: new Map(cur.map((x) => [x.id, x])), order: ids(cur) };
      lists.set(k, l);
    }
    return l;
  };
  const map = (k: MapKey) => (patch[k] ??= { ...(s[k] as Loose) }) as Loose;
  const nested = (k: Nested, item: string) => {
    const top = (patch[k] ??= { ...(s[k] as Loose) }) as Record<string, Loose>;
    if (top[item] === (s[k] as Record<string, Loose>)[item]) top[item] = { ...(top[item] ?? {}) };
    return top[item];
  };

  for (const { id, data } of docs) {
    const [head, ...rest] = id.split("/");
    if (rest.length === 0) {
      if (!(SINGLETONS as readonly string[]).includes(head)) continue;
      const k = head as Singleton;
      const v = data ?? base[k];
      if (!same(s[k], v)) patch[k] = v;
    } else if (head === "_order") {
      const k = rest[0] as List;
      if ((LISTS as readonly string[]).includes(k) && Array.isArray(data)) list(k).order = data as string[];
    } else if ((LISTS as readonly string[]).includes(head)) {
      const l = list(head as List), key = rest.join("/");
      if (data == null) l.items.delete(key);
      else {
        if (!l.items.has(key) && !l.order.includes(key)) l.order.push(key);
        l.items.set(key, data as Item);
      }
    } else if ((MAPS as readonly string[]).includes(head)) {
      const m = map(head as MapKey), key = rest.join("/");
      if (data == null) delete m[key];
      else m[key] = data;
    } else if ((NESTED as readonly string[]).includes(head) && rest.length >= 2) {
      const [item, ...day] = rest;
      const m = nested(head as Nested, item), key = day.join("/");
      if (data == null) delete m[key];
      else m[key] = data;
      if (Object.keys(m).length === 0) delete (patch[head] as Loose)[item];
    }
  }

  for (const [k, { items, order }] of lists) {
    const seen = new Set<string>();
    const next: Item[] = [];
    for (const id of order) {
      const x = items.get(id);
      if (x && !seen.has(id)) { next.push(x); seen.add(id); }
    }
    for (const [id, x] of items) if (!seen.has(id)) next.push(x);
    const cur = s[k] as unknown as Item[];
    if (next.length !== cur.length || next.some((x, i) => x !== cur[i])) patch[k] = next;
  }

  for (const k of [...MAPS, ...NESTED]) if (k in patch && same(patch[k], s[k])) delete patch[k];
  return Object.keys(patch).length ? (patch as Partial<DataState>) : null;
}

/** Photo keys the state refers to (avatar, journal scrapbook, vision board). */
export function imageKeysOf(s: DataState): string[] {
  const keys = new Set<string>();
  if (s.profile.avatar?.kind === "upload") keys.add(s.profile.avatar.imageKey);
  for (const j of Object.values(s.journal)) for (const it of (j as { scrapbook?: { imageKey?: string }[] }).scrapbook ?? []) if (it.imageKey) keys.add(it.imageKey);
  for (const v of s.vision) if (v.imageKey) keys.add(v.imageKey);
  return [...keys];
}
