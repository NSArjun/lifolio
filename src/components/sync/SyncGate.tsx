"use client";
import { useAuth } from "@clerk/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Splash } from "@/components/shell/Splash";
import { syncEnabled } from "@/lib/sync/config";
import { switchToAccount } from "@/lib/sync/account";
import { SyncEngine } from "@/lib/sync/engine";

/** How long a new device waits for the account's data before opening anyway (it keeps syncing after). */
const FIRST_SYNC_WAIT = 8000;

/**
 * Signed in: make the local data this account's, start syncing, and hold the
 * splash screen until this device has the account's data. That way a new
 * phone opens on your dashboard instead of onboarding.
 */
export function SyncGate({ children }: { children: ReactNode }) {
  const { userId, getToken } = useAuth();
  const tokenRef = useRef(getToken);
  tokenRef.current = getToken;
  const [readyFor, setReadyFor] = useState<string | null>(null);

  useEffect(() => {
    if (!syncEnabled || !userId) return;
    let engine: SyncEngine | undefined;
    let cancelled = false;
    (async () => {
      await switchToAccount(userId);
      if (cancelled) return;
      engine = new SyncEngine(userId, () => tokenRef.current());
      await Promise.race([engine.start().catch(() => {}), new Promise((r) => setTimeout(r, FIRST_SYNC_WAIT))]);
      if (!cancelled) setReadyFor(userId);
    })();
    return () => { cancelled = true; engine?.stop(); };
  }, [userId]);

  if (syncEnabled && readyFor !== userId) return <Splash />;
  return <>{children}</>;
}
