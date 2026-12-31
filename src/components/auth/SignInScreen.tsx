"use client";
import { SignIn } from "@clerk/react";
import { CalendarCheck, Flame, NotebookPen, ShieldCheck } from "lucide-react";
import { LogoLockup } from "@/components/brand";
import { TAGLINE } from "@/lib/brand";
import { syncEnabled } from "@/lib/sync/config";

const POINTS = [
  { icon: CalendarCheck, text: "Plan your days, weeks and the whole of 2027" },
  { icon: Flame, text: "Build habits and keep your streaks alive" },
  { icon: NotebookPen, text: "Journal, track your mood and see how you grow" },
  { icon: ShieldCheck, text: syncEnabled ? "Synced privately across your devices" : "Your entries stay on your device" },
];

/** Shown when sign-in is on and nobody is signed in: the brand on the left, Clerk on the right. */
export function SignInScreen() {
  return (
    <main id="main" className="grid min-h-screen md:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-rail p-12 text-cream md:flex md:flex-col md:justify-between">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-butter/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-bubblegum/15 blur-3xl" />
        <LogoLockup theme="dark" size={34} />
        <div className="relative max-w-md">
          <p className="font-hand text-3xl text-butter">Your 2027 starts here.</p>
          <h1 className="mt-2 font-display text-5xl font-extrabold leading-[1.05]">Lock in. Become your best self.</h1>
          <ul className="mt-8 space-y-3">
            {POINTS.map((p) => (
              <li key={p.text} className="flex items-center gap-3 text-cream/85">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10"><p.icon size={18} /></span>
                {p.text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-cream/50">{TAGLINE}</p>
      </section>
      <section className="flex flex-col items-center justify-center gap-6 px-4 py-10">
        <div className="md:hidden">
          <LogoLockup variant="stacked" size={30} />
        </div>
        <SignIn routing="hash" withSignUp fallbackRedirectUrl="/" signUpFallbackRedirectUrl="/onboarding" />
      </section>
    </main>
  );
}
