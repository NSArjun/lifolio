"use client";
import { createClient, type RealtimeChannel, type SupabaseClient } from "@supabase/supabase-js";
import { create } from "zustand";
import { pickData, useStore } from "@/store";
import type { DataState } from "@/store/defaults";
import { migrate, SCHEMA_VERSION } from "@/store/migrations";
import { getImageBlob, setImageRemote } from "@/lib/images";
import { uid } from "@/lib/id";
import { SUPABASE_KEY, SUPABASE_URL } from "./config";
import { applyDocs, diffState, docsOf, imageKeysOf, type DocChange } from "./docs";

export type SyncState = "off" | "starting" | "syncing" | "synced" | "offline" | "error" | "outdated";
export interface SyncStatus { state: SyncState; lastSync?: string; error?: string; pending: number }

/** What Settings shows. */
export const useSyncStatus = create<SyncStatus>(() => ({ state: "off", pending: 0 }));
let current: SyncEngine | null = null;
/** "Sync now" in Settings: re-checks everything with the server. */
export const syncNow = () => current?.syncNow();

interface Row { doc_id: string; data: unknown; deleted: boolean; updated_at: string; rev: number; v: number }
interface Pending { data: unknown | null; at: string }

const TABLE = "lifolio_docs";
const BUCKET = "images";
const PAGE = 1000;
const BATCH = 400;
/** Re-read a few recent revisions on each pull, in case a slow write landed behind a newer one. */
const OVERLAP = 100;

function deviceId() {
  let id = localStorage.getItem("lifolio-device");
  if (!id) { id = uid("dev"); localStorage.setItem("lifolio-device", id); }
  return id;
}

const isOffline = () => typeof navigator !== "undefined" && navigator.onLine === false;
const describe = (e: unknown) => (e && typeof e === "object" && "message" in e ? String((e as { message: unknown }).message) : String(e));

export class SyncEngine {
  private db: SupabaseClient;
  private device = deviceId();
  private pending: Map<string, Pending>;
  private uploads: Set<string>;
  private applying = false;
  private stopped = false;
  private outdated = false;
  private pushTimer?: ReturnType<typeof setTimeout>;
  private pullTimer?: ReturnType<typeof setTimeout>;
  private tick?: ReturnType<typeof setInterval>;
  private channel?: RealtimeChannel;
  private busy: Promise<void> = Promise.resolve();
  private cleanups: (() => void)[] = [];
  /** Whether the live-update channel is connected. */
  private live = false;
  private ticks = 0;
  private rejoinTimer?: ReturnType<typeof setTimeout>;

  constructor(private userId: string, getToken: () => Promise<string | null>) {
    this.db = createClient(SUPABASE_URL, SUPABASE_KEY, {
      accessToken: async () => (await getToken().catch(() => null)) ?? "",
    });
    this.pending = new Map(Object.entries(this.load<Record<string, Pending>>("pending") ?? {}));
    this.uploads = new Set(this.load<string[]>("uploads") ?? []);
  }

  // ---------- local bookkeeping ----------
  private key = (k: string) => `lifolio-sync:${this.userId}:${k}`;
  private load<T>(k: string): T | null {
    try { return JSON.parse(localStorage.getItem(this.key(k)) ?? "null") as T | null; } catch { return null; }
  }
  private save(k: string, v: unknown) { localStorage.setItem(this.key(k), JSON.stringify(v)); }
  private savePending() { this.save("pending", Object.fromEntries(this.pending)); this.status({ pending: this.pending.size }); }
  private get cursor(): number | null { return this.load<number>("cursor"); }
  private set cursor(v: number | null) { this.save("cursor", v); }

  private status(p: Partial<SyncStatus>) { if (!this.stopped) useSyncStatus.setState(p); }

  /** One network job at a time, so pushes and pulls never interleave. */
  private run(job: () => Promise<void>) {
    this.busy = this.busy.then(job).catch((e) => this.fail(e));
    return this.busy;
  }

  private fail(e: unknown) {
    if (isOffline()) this.status({ state: "offline" });
    else this.status({ state: "error", error: describe(e) });
  }

  // ---------- lifecycle ----------
  /** Resolves once this device has the account's data (or the first attempt failed). */
  async start(): Promise<void> {
    current = this;
    this.status({ state: "starting", pending: this.pending.size, error: undefined });
    setImageRemote({
      saved: (key) => { this.uploads.add(key); this.save("uploads", [...this.uploads]); this.schedulePush(); },
      download: (key) => this.download(key),
    });

    const unsub = useStore.subscribe((next, prev) => {
      if (this.applying || this.stopped) return;
      const changes = diffState(prev as DataState, next as DataState);
      if (changes.length) this.queue(changes);
    });
    this.cleanups.push(unsub);

    const onFocus = () => {
      if (document.visibilityState === "visible") this.schedulePull(0);
      else this.flush();
    };
    const onOnline = () => { this.schedulePush(0); this.schedulePull(0); };
    const onOffline = () => this.status({ state: "offline" });
    document.addEventListener("visibilitychange", onFocus);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    this.cleanups.push(() => {
      document.removeEventListener("visibilitychange", onFocus);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    });
    // A safety net in case a live update is missed: every 45s, or every 15s while live updates are down.
    this.tick = setInterval(() => {
      // Sign-in tokens last about a minute; hand the live connection a fresh one so it isn't dropped.
      if (this.live) void this.db.realtime.setAuth().catch(() => {});
      if (document.visibilityState !== "visible") return;
      this.ticks++;
      if (!this.live || this.ticks % 3 === 0) this.schedulePull(0);
    }, 15_000);

    await this.run(() => this.firstPull());
    this.listen();
    this.schedulePush(0);
  }

  stop() {
    this.flush();
    this.stopped = true;
    if (current === this) current = null;
    clearTimeout(this.pushTimer);
    clearTimeout(this.pullTimer);
    clearInterval(this.tick);
    clearTimeout(this.rejoinTimer);
    this.cleanups.forEach((f) => f());
    if (this.channel) this.db.removeChannel(this.channel);
    setImageRemote(null);
    useSyncStatus.setState({ state: "off", pending: 0 });
  }

  syncNow() {
    this.schedulePush(0);
    return this.run(() => (this.cursor === null ? this.firstPull() : this.pull(0)));
  }

  private listen() {
    const channel = this.db
      .channel(`lifolio-${this.userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: TABLE, filter: `user_id=eq.${this.userId}` }, () => this.schedulePull(400))
      .subscribe((state, err) => {
        if (this.stopped || channel !== this.channel) return;
        this.live = state === "SUBSCRIBED";
        // Catch up on anything missed while disconnected.
        if (this.live) { this.schedulePull(0); return; }
        if (state !== "CLOSED") console.warn("[sync] live updates:", state, err?.message ?? "");
        // The server drops the channel when a token runs out; join again with a fresh one.
        clearTimeout(this.rejoinTimer);
        this.rejoinTimer = setTimeout(() => this.rejoin(), 3000);
      });
    this.channel = channel;
  }

  private async rejoin() {
    if (this.stopped) return;
    const old = this.channel;
    this.channel = undefined;
    if (old) await this.db.removeChannel(old).catch(() => {});
    await this.db.realtime.setAuth().catch(() => {});
    if (!this.stopped) this.listen();
  }

  // ---------- sending ----------
  private queue(changes: DocChange[]) {
    const at = new Date().toISOString();
    for (const c of changes) this.pending.set(c.id, { data: c.data, at });
    this.savePending();
    this.schedulePush();
  }

  private schedulePush(ms = 1500) {
    clearTimeout(this.pushTimer);
    this.pushTimer = setTimeout(() => void this.run(() => this.push()), ms);
  }

  /** Send now, e.g. when the app goes to the background. */
  private flush() {
    if (this.stopped || (!this.pending.size && !this.uploads.size)) return;
    clearTimeout(this.pushTimer);
    void this.run(() => this.push());
  }

  private async push() {
    if (this.stopped || this.outdated || isOffline()) return;
    if (this.pending.size) {
      this.status({ state: "syncing" });
      const sent = [...this.pending.entries()];
      for (let i = 0; i < sent.length; i += BATCH) {
        const batch = sent.slice(i, i + BATCH);
        const { error } = await this.db.rpc("lifolio_push", {
          docs: batch.map(([doc_id, p]) => ({ doc_id, data: p.data, deleted: p.data === null, updated_at: p.at, device_id: this.device, v: SCHEMA_VERSION })),
        });
        if (error) throw error;
        // Keep anything edited again while this was in flight.
        for (const [id, p] of batch) if (this.pending.get(id)?.at === p.at) this.pending.delete(id);
        this.savePending();
      }
    }
    await this.pushPhotos();
    this.status({ state: "synced", lastSync: new Date().toISOString(), error: undefined });
  }

  private async pushPhotos() {
    for (const key of [...this.uploads]) {
      const blob = await getImageBlob(key);
      if (blob) {
        const { error } = await this.db.storage.from(BUCKET).upload(`${this.userId}/${key}`, blob, { upsert: false, contentType: blob.type || "image/jpeg" });
        // "Already exists" means another device (or an earlier try) sent it.
        if (error && !/exists|duplicate|409/i.test(describe(error))) throw error;
      }
      this.uploads.delete(key);
      this.save("uploads", [...this.uploads]);
    }
  }

  private async download(key: string): Promise<Blob | undefined> {
    const { data, error } = await this.db.storage.from(BUCKET).download(`${this.userId}/${key}`);
    return error ? undefined : (data ?? undefined);
  }

  // ---------- receiving ----------
  private schedulePull(ms = 400) {
    clearTimeout(this.pullTimer);
    // Until the first sync has worked (say the app opened offline), keep retrying that.
    this.pullTimer = setTimeout(() => void this.run(() => (this.cursor === null ? this.firstPull() : this.pull(Math.max(0, this.cursor - OVERLAP)))), ms);
  }

  private async fetchSince(from: number): Promise<Row[]> {
    const rows: Row[] = [];
    let after = from;
    for (;;) {
      const { data, error } = await this.db
        .from(TABLE)
        .select("doc_id,data,deleted,updated_at,rev,v")
        .gt("rev", after)
        .order("rev", { ascending: true })
        .limit(PAGE);
      if (error) throw error;
      rows.push(...(data as Row[]));
      if (!data || data.length < PAGE) return rows;
      after = (data[data.length - 1] as Row).rev;
    }
  }

  /** The first sync on this device: take the account's data, then send whatever only this device has. */
  private async firstPull() {
    if (isOffline()) { this.status({ state: "offline" }); return; }
    const first = this.cursor === null;
    const rows = await this.fetchSince(first ? 0 : Math.max(0, (this.cursor ?? 0) - OVERLAP));
    this.applyRows(rows);
    if (first) {
      const remote = new Set(rows.map((r) => r.doc_id));
      const state = pickData(useStore.getState());
      const missing = docsOf(state).filter((d) => !remote.has(d.id) && !this.pending.has(d.id));
      if (missing.length) this.queue(missing);
      for (const key of imageKeysOf(state)) this.uploads.add(key);
      this.save("uploads", [...this.uploads]);
    }
    this.status({ state: "synced", lastSync: new Date().toISOString(), error: undefined });
  }

  private async pull(from: number) {
    if (this.stopped || isOffline()) return;
    this.applyRows(await this.fetchSince(from));
    this.status({ state: this.outdated ? "outdated" : "synced", lastSync: new Date().toISOString(), error: undefined });
  }

  private applyRows(rows: Row[]) {
    if (!rows.length) { if (this.cursor === null) this.cursor = 0; return; }
    const docs: DocChange[] = [];
    let oldest = SCHEMA_VERSION;
    for (const r of rows) {
      if (r.v > SCHEMA_VERSION) { this.outdated = true; continue; }
      const mine = this.pending.get(r.doc_id);
      if (mine && mine.at > r.updated_at) continue; // this device's edit is newer and still to be sent
      if (mine) this.pending.delete(r.doc_id);
      oldest = Math.min(oldest, r.v);
      docs.push({ id: r.doc_id, data: r.deleted ? null : r.data });
    }
    this.cursor = Math.max(this.cursor ?? 0, ...rows.map((r) => r.rev));
    this.savePending();
    if (this.outdated) this.status({ state: "outdated" });

    const state = pickData(useStore.getState());
    const patch = applyDocs(state, docs);
    if (!patch) return;
    let next: Partial<DataState> = patch;
    // Data written by an older version of the app gets the same upgrades as stored data.
    if (oldest < SCHEMA_VERSION) next = migrate({ ...state, ...patch }, oldest);
    this.applying = true;
    try { useStore.setState({ ...next, updatedAt: new Date().toISOString() }); }
    finally { this.applying = false; }
  }
}
