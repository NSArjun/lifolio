import Link from "next/link";
import { LogoLockup } from "@/components/brand";

export const metadata = { title: "Offline" };

export default function Offline() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center">
      <LogoLockup variant="stacked" size={36} />
      <p className="max-w-sm text-hand text-2xl">You&apos;re offline. Everything you&apos;ve logged is safe on this device.</p>
      <Link href="/" className="pill bg-butter on-pastel shadow-hard-sm">Back to today</Link>
    </div>
  );
}
