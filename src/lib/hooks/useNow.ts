"use client";
import { useEffect, useState } from "react";
import { todayISO } from "@/lib/date";

/** Current time, re-rendering every `intervalMs` (default 1 min). */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** Today's ISO date; flips at midnight. */
export function useToday(): string {
  return todayISO(useNow(30_000));
}
