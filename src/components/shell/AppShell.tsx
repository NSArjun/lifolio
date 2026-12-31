"use client";
import { usePathname, useRouter } from "next/navigation";
import { normPath } from "@/lib/nav";
import { useEffect, type ReactNode } from "react";
import { useStore } from "@/store";
import { useHydrated } from "@/lib/hooks/useHydrated";
import { Toaster } from "@/components/ui/Toaster";
import { ThemeApplier } from "./ThemeApplier";
import { Rail } from "./Rail";
import { BottomBar } from "./BottomBar";
import { MobileTopBar } from "./MobileTopBar";
import { MoreSheet } from "./MoreSheet";
import { Splash } from "./Splash";
import { GlobalLayer } from "./GlobalLayer";

const BARE_ROUTES = ["/onboarding", "/offline"];

export function AppShell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const onboarded = useStore((s) => s.profile.onboarded);
  const pathname = usePathname();
  const router = useRouter();
  const bare = BARE_ROUTES.includes(normPath(pathname));

  useEffect(() => {
    if (hydrated && !onboarded && !bare) router.replace("/onboarding");
  }, [hydrated, onboarded, bare, router]);

  // Bare routes (onboarding, offline) need no stored data, so they render on the server too.
  if (!bare && (!hydrated || !onboarded)) {
    return (
      <>
        <ThemeApplier />
        <Splash />
      </>
    );
  }

  return (
    <>
      <ThemeApplier />
      {bare ? (
        <main id="main">{children}</main>
      ) : (
        <>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:border-2 focus:border-line focus:bg-paper focus:px-4 focus:py-2 focus:font-bold">
            Skip to content
          </a>
          <Rail />
          <MobileTopBar />
          <main id="main" className="print-full w-full px-4 pb-[calc(5.75rem+env(safe-area-inset-bottom))] pt-4 md:pb-12 md:pl-[132px] md:pr-8 md:pt-8 2xl:pr-10">
            {children}
          </main>
          <BottomBar />
          <MoreSheet />
          <GlobalLayer />
        </>
      )}
      <Toaster />
    </>
  );
}
