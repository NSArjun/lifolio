"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import clsx from "clsx";
import { AnimatePresence, animate, motion, useMotionValue, useTransform, type ValueAnimationTransition } from "framer-motion";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/brand";
import { Avatar } from "@/components/brand/Avatar";
import { useStore } from "@/store";
import { useUI } from "@/store/ui";
import { ALL_NAV, isActive, NAV_CHARMS, NAV_PRIMARY, NAV_SECONDARY, NAV_SETTINGS } from "@/lib/nav";
import { BG } from "@/lib/theme/colors";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { delight, SPRING, tx } from "@/lib/motion";
import { onLogoClick } from "@/lib/eggs";
import { RailButton } from "./RailButton";
import { BarDefs, NOTCH, notchPath, useSize } from "./notch";

const W = 84;
const BUBBLE = 50;
const SHAPE = { ...NOTCH, radius: 28 };

/**
 * Desktop: a black, grained vertical rail. The current section pops out of the
 * right edge in a coloured bubble seated in a notch; both glide between items.
 */
export function Rail() {
  const pathname = usePathname();
  const avatar = useStore((s) => s.profile.avatar);
  const name = useStore((s) => s.profile.name);
  const openQuickAdd = useUI((s) => s.openQuickAdd);
  const charmDrop = useUI((s) => s.charmDrop);
  const level = useAnimationLevel();
  const nav = useRef<HTMLElement>(null);
  const { h } = useSize(nav);
  const uid = useId().replace(/:/g, "");
  const current = ALL_NAV.find((n) => isActive(pathname, n.href));

  const [cy, setCy] = useState<number | null>(null);
  const measure = useCallback(() => {
    const el = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!el || !nav.current) return setCy(null);
    const a = el.getBoundingClientRect();
    const b = nav.current.getBoundingClientRect();
    setCy(a.top + a.height / 2 - b.top);
  }, []);
  useLayoutEffect(measure, [measure, pathname, h]);

  const y = useMotionValue(cy ?? 0);
  const placed = useRef(false);
  useEffect(() => {
    if (cy === null) return;
    if (!placed.current || level === "off") { y.set(cy); placed.current = true; return; }
    const a = animate(y, cy, tx(level, SPRING.soft) as ValueAnimationTransition<number>);
    return () => a.stop();
  }, [cy, level, y]);
  const d = useTransform(y, (v) => notchPath(h, W, cy === null ? null : v, SHAPE));
  const bubbleY = useTransform(y, (v) => v - BUBBLE / 2);
  const Icon = current?.icon;

  return (
    <nav ref={nav} aria-label="Main" className="no-print fixed left-4 top-4 z-40 hidden h-[calc(100vh-2rem)] w-[84px] flex-col items-center py-4 md:flex">
      {h > 0 && (
        <svg width={W} height={h} className="pointer-events-none absolute inset-0 overflow-visible drop-shadow-[0_12px_22px_rgb(0_0_0/0.25)]" aria-hidden>
          <BarDefs id={uid} />
          {/* Drawn as a horizontal bar, turned so its notched edge faces right. */}
          <g transform={`matrix(0 1 -1 0 ${W} 0)`}>
            <motion.path d={d} fill="rgb(var(--rail))" filter={`url(#${uid}-grain)`} />
            <motion.path d={d} fill={`url(#${uid}-sheen)`} />
            <motion.path d={d} fill="none" stroke="#fff" strokeOpacity="0.09" strokeWidth="1" />
          </g>
        </svg>
      )}
      {current && Icon && cy !== null && (
        <motion.span aria-hidden style={{ y: bubbleY, width: BUBBLE, height: BUBBLE, left: W - 4 - BUBBLE / 2 }}
          className={clsx("pointer-events-none absolute top-0 z-10 grid place-items-center rounded-full text-onpastel shadow-[inset_0_2px_0_rgb(255_255_255/0.55),inset_0_-3px_6px_rgb(0_0_0/0.12),0_8px_14px_rgb(0_0_0/0.3)]", BG[current.color])}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={current.href} className="grid place-items-center"
              initial={{ scale: 0.4, rotate: -25, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}
              transition={tx(level, SPRING.delight)}>
              <Icon size={22} strokeWidth={2.4} />
            </motion.span>
          </AnimatePresence>
        </motion.span>
      )}
      <button type="button" onClick={onLogoClick} aria-label="Lifolio" className="relative mb-3 rounded-full p-1 focus-visible:outline-cream">
        <LogoMark size={44} theme="dark" />
      </button>
      <div onScroll={measure} className="no-scrollbar relative flex flex-1 flex-col items-center justify-between gap-2 overflow-y-auto py-1">
        <div className="flex flex-col items-center gap-1.5">
          {NAV_PRIMARY.map((n) => <RailButton key={n.href} item={n} active={isActive(pathname, n.href)} />)}
        </div>
        <button
          type="button"
          onClick={() => openQuickAdd()}
          aria-label="Quick add (Ctrl/Cmd + K)"
          title="Quick add  ⌘K"
          data-tour="quickadd-desktop"
          className="group relative my-2 grid h-12 w-12 shrink-0 place-items-center rounded-[18px] bg-accent text-onpastel ring-1 ring-white/15 shadow-[inset_0_2px_0_rgb(255_255_255/0.55),inset_0_-4px_8px_rgb(0_0_0/0.14),0_8px_16px_rgb(0_0_0/0.4)] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 focus-visible:outline-cream"
        >
          <Plus size={24} strokeWidth={3} className="transition-transform duration-300 group-hover:rotate-90" />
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
