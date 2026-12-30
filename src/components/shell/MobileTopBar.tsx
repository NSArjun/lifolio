"use client";
import Link from "next/link";
import { Plus, Settings } from "lucide-react";
import { LogoLockup } from "@/components/brand";
import { Avatar } from "@/components/brand/Avatar";
import { useStore } from "@/store";
import { useUI } from "@/store/ui";
import { onLogoClick } from "@/lib/eggs";

const btn = "grid h-10 w-10 place-items-center rounded-full border-2 border-line shadow-hard-xs active:translate-x-px active:translate-y-px active:shadow-none";

/** Mobile: app name on the left; quick add, settings and profile on the right. */
export function MobileTopBar() {
  const avatar = useStore((s) => s.profile.avatar);
  const name = useStore((s) => s.profile.name);
  const openQuickAdd = useUI((s) => s.openQuickAdd);
  return (
    <header className="no-print sticky top-0 z-30 border-b-2 border-line/10 bg-cream/85 pt-[env(safe-area-inset-top)] backdrop-blur-md md:hidden">
      <div className="flex h-14 items-center gap-2 px-4">
        <button type="button" onClick={onLogoClick} aria-label="Lifolio" className="flex items-center gap-2 rounded-full">
          <LogoLockup size={22} />
        </button>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={() => openQuickAdd()} aria-label="Quick add" data-tour="quickadd" className={`${btn} bg-accent text-onpastel`}><Plus size={19} strokeWidth={2.8} /></button>
          <Link href="/settings" aria-label="Settings" data-tour="settings" className={`${btn} bg-paper`}><Settings size={18} strokeWidth={2.2} /></Link>
          <Link href="/settings#profile" aria-label={`Profile${name ? `: ${name}` : ""}`} className="rounded-full border-2 border-line shadow-hard-xs"><Avatar avatar={avatar} size={36} /></Link>
        </div>
      </div>
    </header>
  );
}
