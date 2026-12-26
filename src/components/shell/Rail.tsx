"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { motion } from "framer-motion";
import { LogoMark } from "@/components/brand";
import { Avatar } from "@/components/brand/Avatar";
import { useStore } from "@/store";
import { useUI } from "@/store/ui";
import { isActive, NAV_CHARMS, NAV_PRIMARY, NAV_SECONDARY, NAV_SETTINGS } from "@/lib/nav";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { delight } from "@/lib/motion";
import { onLogoClick } from "@/lib/eggs";
import { RailButton } from "./RailButton";

/** Desktop: dark floating vertical icon rail. */
export function Rail() {
  const pathname = usePathname();
  const avatar = useStore((s) => s.profile.avatar);
  const name = useStore((s) => s.profile.name);
  const openQuickAdd = useUI((s) => s.openQuickAdd);
  const charmDrop = useUI((s) => s.charmDrop);
  const level = useAnimationLevel();

  return (
    <nav
      aria-label="Main"
      className="no-print fixed left-4 top-4 z-40 hidden h-[calc(100vh-2rem)] w-[84px] flex-col items-center rounded-rail border-2 border-line bg-rail py-4 md:flex dark:border-line/40"
    >
      <button type="button" onClick={onLogoClick} aria-label="Lifolio" className="mb-3 rounded-full p-1 focus-visible:outline-cream">
        <LogoMark size={44} theme="dark" />
      </button>
      <div className="no-scrollbar flex flex-1 flex-col items-center justify-between gap-2 overflow-y-auto py-1">
        <div className="flex flex-col items-center gap-1.5">
          {NAV_PRIMARY.map((n) => <RailButton key={n.href} item={n} active={isActive(pathname, n.href)} />)}
        </div>
        <button
          type="button"
          onClick={() => openQuickAdd()}
          aria-label="Quick add (Ctrl/Cmd + K)"
          title="Quick add  ⌘K"
          className="group relative my-2 h-12 w-12 shrink-0 rounded-full focus-visible:outline-cream"
        >
          <span aria-hidden className="absolute inset-0 translate-x-[3px] translate-y-[3px] rounded-full bg-cream" />
          <span className="relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-cream bg-accent text-onpastel transition-transform duration-150 group-hover:-translate-y-0.5 group-active:translate-x-[3px] group-active:translate-y-[3px]">
            <Plus size={24} strokeWidth={3} />
          </span>
        </button>
        <div className="flex flex-col items-center gap-1.5">
          {NAV_SECONDARY.map((n) => <RailButton key={n.href} item={n} active={isActive(pathname, n.href)} />)}
        </div>
        <div className="mt-2 flex flex-col items-center gap-1.5">
          <motion.div key={charmDrop} initial={charmDrop && delight(level) ? { y: -6, rotate: -8 } : false} animate={{ y: 0, rotate: 0 }} transition={{ type: "spring", stiffness: 500, damping: 12 }}>
            <RailButton item={NAV_CHARMS} active={isActive(pathname, NAV_CHARMS.href)} />
          </motion.div>
          <RailButton item={NAV_SETTINGS} active={isActive(pathname, NAV_SETTINGS.href)} />
          <Link href="/settings#profile" aria-label={`Profile${name ? `: ${name}` : ""}`} className="mt-1 rounded-full focus-visible:outline-cream">
            <Avatar avatar={avatar} size={42} />
          </Link>
        </div>
      </div>
    </nav>
  );
}
