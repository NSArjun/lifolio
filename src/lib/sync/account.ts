"use client";
import { STORE_KEY, useStore } from "@/store";
import { initialData } from "@/store/defaults";

/** Which account the data in `lifolio-store` belongs to. */
const OWNER_KEY = "lifolio-owner";
const stashKey = (userId: string) => `${STORE_KEY}:${userId}`;

export type AccountChange = "same" | "adopted" | "switched";

/**
 * Make the local store belong to `userId`.
 * - same account as last time: nothing to do
 * - first sign-in on this device: the data already here becomes this account's
 * - a different account: park the old account's data and load this one's (or start empty)
 */
export async function switchToAccount(userId: string): Promise<AccountChange> {
  const owner = localStorage.getItem(OWNER_KEY);
  if (owner === userId) return "same";
  if (!owner) {
    localStorage.setItem(OWNER_KEY, userId);
    return "adopted";
  }
  const current = localStorage.getItem(STORE_KEY);
  if (current) localStorage.setItem(stashKey(owner), current);
  const theirs = localStorage.getItem(stashKey(userId));
  localStorage.setItem(OWNER_KEY, userId);
  useStore.setState(initialData());
  if (theirs) {
    localStorage.setItem(STORE_KEY, theirs);
    localStorage.removeItem(stashKey(userId));
    await useStore.persist.rehydrate();
  }
  return "switched";
}
