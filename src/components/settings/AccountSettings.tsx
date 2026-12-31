"use client";
import { useClerk, useUser } from "@clerk/react";
import { formatDistanceToNow } from "date-fns";
import { Cloud, CloudOff, LogOut, RefreshCw, UserCog } from "lucide-react";
import { useEffect, useState } from "react";
import { authEnabled } from "@/lib/auth";
import { syncEnabled } from "@/lib/sync/config";
import { syncNow, useSyncStatus, type SyncStatus } from "@/lib/sync/engine";
import { Button } from "@/components/ui/Button";
import { Section } from "./Section";

/** Signed-in account, from Clerk. Hidden when sign-in isn't configured. */
export function AccountSettings() {
  if (!authEnabled) return null;
  return <Account />;
}

function Account() {
  const { user } = useUser();
  const clerk = useClerk();
  if (!user) return null;
  const email = user.primaryEmailAddress?.emailAddress;
  return (
    <Section
      id="account"
      title="Account"
      description={
        syncEnabled
          ? "You're signed in. Your data syncs privately to your account, so every device you sign in on has it."
          : "You're signed in. Your planner data stays on this device."
      }
      deco={{ variant: "heart", color: "mint" }}
    >
      <div className="flex flex-wrap items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={user.imageUrl} alt="" className="h-14 w-14 rounded-full border-2 border-line object-cover" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{user.fullName || user.username || email}</p>
          {email && <p className="truncate text-sm text-muted">{email}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" icon={<UserCog size={15} />} onClick={() => clerk.openUserProfile()}>Manage account</Button>
          <Button size="sm" variant="coral" icon={<LogOut size={15} />} onClick={() => clerk.signOut({ redirectUrl: "/" })}>Sign out</Button>
        </div>
      </div>
      {syncEnabled && <SyncRow />}
    </Section>
  );
}

const LABEL: Record<SyncStatus["state"], string> = {
  off: "Sync is off",
  starting: "Connecting…",
  syncing: "Syncing…",
  synced: "Synced",
  offline: "Offline: changes will sync when you're back online",
  error: "Couldn't sync",
  outdated: "Update Lifolio to keep syncing: another device has a newer version",
};

function SyncRow() {
  const status = useSyncStatus();
  const [busy, setBusy] = useState(false);
  // Re-render every 30s so "2 minutes ago" stays true.
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 30_000); return () => clearInterval(t); }, []);
  const bad = status.state === "offline" || status.state === "error" || status.state === "outdated";
  const when = status.state === "synced" && status.lastSync ? ` ${formatDistanceToNow(new Date(status.lastSync), { addSuffix: true })}` : "";
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-line bg-paper px-4 py-3" role="status">
      {bad ? <CloudOff size={18} aria-hidden /> : <Cloud size={18} aria-hidden />}
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{LABEL[status.state]}{when}</p>
        {status.state === "error" && status.error && <p className="truncate text-sm text-muted">{status.error}</p>}
        {status.pending > 0 && status.state !== "syncing" && <p className="text-sm text-muted">{status.pending} change{status.pending === 1 ? "" : "s"} waiting to sync</p>}
      </div>
      <Button
        size="sm"
        icon={<RefreshCw size={15} className={busy ? "animate-spin" : undefined} />}
        disabled={busy}
        onClick={async () => { setBusy(true); try { await syncNow(); } finally { setBusy(false); } }}
      >
        Sync now
      </Button>
    </div>
  );
}
