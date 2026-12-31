import { authEnabled } from "@/lib/auth";

/** Supabase project URL and publishable (anon) key. Both are public by design; access rules in the database keep each account's data private. */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** Sync runs only with sign-in on and a Supabase project configured. */
export const syncEnabled = authEnabled && SUPABASE_URL.startsWith("https://") && SUPABASE_KEY.length > 20;
