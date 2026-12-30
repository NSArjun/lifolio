/**
 * Clerk publishable key (pk_test_… / pk_live_…). Public by design: it is sent
 * to the browser. When it is missing, Lifolio runs as before with no sign-in,
 * which keeps local development and forks working without an account.
 */
export const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
export const authEnabled = CLERK_KEY.startsWith("pk_");
