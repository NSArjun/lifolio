import { LogoLockup } from "@/components/brand";

/** Shown while the local store hydrates (and as the PWA splash). */
export function Splash() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <LogoLockup variant="stacked" size={40} animate />
    </div>
  );
}
