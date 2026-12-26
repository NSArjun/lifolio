"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Plus } from "lucide-react";
import clsx from "clsx";
import { useUI } from "@/store/ui";
import { isActive, MOBILE_BAR, type NavItem } from "@/lib/nav";
import { BG } from "@/lib/theme/colors";

function BarLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link href={item.href} aria-label={item.label} aria-current={active ? "page" : undefined} className={clsx("flex h-11 w-11 items-center justify-center rounded-full border-2 focus-visible:outline-cream", active ? clsx(BG[item.color], "border-cream text-onpastel") : "border-transparent text-onrail")}>
      <Icon size={21} strokeWidth={2.25} />
    </Link>
  );
}

/** Mobile: floating black bottom bar with a raised center FAB. */
export function BottomBar() {
  const pathname = usePathname();
  const openQuickAdd = useUI((s) => s.openQuickAdd);
  const setMoreOpen = useUI((s) => s.setMoreOpen);
  return (
    <nav aria-label="Main" className="no-print fixed inset-x-3 bottom-3 z-40 pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="flex h-16 items-center justify-around rounded-[26px] border-2 border-line bg-rail px-2 dark:border-line/40">
        {MOBILE_BAR.left.map((n) => <BarLink key={n.href} item={n} active={isActive(pathname, n.href)} />)}
        <button type="button" onClick={() => openQuickAdd()} aria-label="Quick add" className="group relative -mt-9 h-16 w-16 rounded-full">
          <span aria-hidden className="absolute inset-0 translate-x-[3px] translate-y-[3px] rounded-full bg-[rgb(var(--shadow))]" />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-line bg-accent text-onpastel transition-transform group-active:translate-x-[3px] group-active:translate-y-[3px]">
            <Plus size={28} strokeWidth={3} />
          </span>
        </button>
        {MOBILE_BAR.right.map((n) => <BarLink key={n.href} item={n} active={isActive(pathname, n.href)} />)}
        <button type="button" onClick={() => setMoreOpen(true)} aria-label="More sections" className="flex h-11 w-11 items-center justify-center rounded-full text-onrail">
          <LayoutGrid size={21} strokeWidth={2.25} />
        </button>
      </div>
    </nav>
  );
}
