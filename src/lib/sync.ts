/**
 * Sync seam. Lifolio is offline-first: the Zustand store (persisted to
 * localStorage, images in IndexedDB) is the source of truth. A backend such as
 * Supabase can implement `SyncAdapter` and be started with `startSync`.
 * Every mutation bumps `updatedAt`, so a simple last-write-wins push/pull works
 * today and per-entity merging can be added later.
 */
import { pickData, useStore } from "@/store";
import type { DataState } from "@/store/defaults";

export interface SyncAdapter {
  pull(): Promise<DataState | null>;
  push(state: DataState): Promise<void>;
}

export function startSync(adapter: SyncAdapter, debounceMs = 2000): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  adapter.pull().then((remote) => {
    if (remote && remote.updatedAt > useStore.getState().updatedAt) useStore.getState().replaceAll(remote);
  });
  const unsub = useStore.subscribe((s, prev) => {
    if (s.updatedAt === prev.updatedAt) return;
    clearTimeout(timer);
    timer = setTimeout(() => adapter.push(pickData(s)), debounceMs);
  });
  return () => { clearTimeout(timer); unsub(); };
}
