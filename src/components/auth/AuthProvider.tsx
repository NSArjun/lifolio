"use client";
import { ClerkProvider, useAuth, useUser } from "@clerk/react";
import { Capacitor } from "@capacitor/core";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { authEnabled, CLERK_KEY } from "@/lib/auth";
import { normPath } from "@/lib/nav";
import { useStore } from "@/store";
import { Splash } from "@/components/shell/Splash";
import { SignInScreen } from "./SignInScreen";
import { SyncGate } from "@/components/sync/SyncGate";

/** Routes that work signed out (the offline fallback page). */
const OPEN_ROUTES = ["/offline"];

const appearance = {
  variables: {
    colorPrimary: "#1A1A1A",
    colorPrimaryForeground: "#FBF5E6",
    colorBackground: "#FFFDF7",
    colorForeground: "#1A1A1A",
    colorInput: "#FFFFFF",
    colorBorder: "#1A1A1A",
    colorRing: "#F7D86B",
    fontFamily: "var(--font-body), system-ui, sans-serif",
    borderRadius: "0.9rem",
  },
  elements: {
    cardBox: "lifolio-clerk-card",
    formButtonPrimary: "lifolio-clerk-primary",
  },
};

/** Google blocks its sign-in page inside app WebViews, so the Android app offers email only. */
const nativeAppearance = {
  ...appearance,
  elements: { ...appearance.elements, socialButtonsRoot: { display: "none" }, dividerRow: { display: "none" } },
};

/** Wraps the app in Clerk when a key is configured; otherwise a no-op. */
export function AuthProvider({ children }: { children: ReactNode }) {
  if (!authEnabled) return <>{children}</>;
  return (
    <ClerkProvider publishableKey={CLERK_KEY} appearance={Capacitor.isNativePlatform() ? nativeAppearance : appearance} afterSignOutUrl="/">
      <AuthGate>{children}</AuthGate>
    </ClerkProvider>
  );
}

function AuthGate({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  const open = OPEN_ROUTES.includes(normPath(usePathname()));
  if (open) return <>{children}</>;
  if (!isLoaded) return <Splash />;
  if (!isSignedIn) return <SignInScreen />;
  return (
    <SyncGate>
      <ProfileSync />
      {children}
    </SyncGate>
  );
}

/** Seeds the local profile name from the account the first time, so onboarding starts filled in. */
function ProfileSync() {
  const { user } = useUser();
  useEffect(() => {
    if (!user) return;
    const { profile, setProfile } = useStore.getState();
    const name = user.firstName || user.fullName || user.username;
    if (name && !profile.name) setProfile({ name });
  }, [user]);
  return null;
}
