"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { AnimatePresence, animate, motion, useMotionValue, useTransform, type ValueAnimationTransition } from "framer-motion";
import { useEffect, useId, useRef } from "react";
import { useUI } from "@/store/ui";
import { ALL_NAV, isActive, MOBILE_BAR, NAV_MORE, shortLabel, type NavItem } from "@/lib/nav";
import { BG } from "@/lib/theme/colors";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { SPRING, tx } from "@/lib/motion";
import { BarDefs, notchPath, useSize } from "./notch";

const H = 66;
const PAD = 30;
/** The bar is drawn taller than it is, so its bottom corners fall off-screen. */
const BLEED = 80;
const BUBBLE = 52;

/**
 * Mobile: a black, softly grained tab bar docked to the bottom edge, running
 * under the system gesture area. The current section rises into a coloured
 * bubble that sits in a notch; tapping another item slides both over.
 * "More" stands in for any page that isn't on the bar, showing that page's icon.
 */
export function BottomBar() {
  const pathname = usePathname();
  const level = useAnimationLevel();
  const setMoreOpen = useUI((s) => s.setMoreOpen);
  const moreOpen = useUI((s) => s.moreOpen);
  const wrap = useRef<HTMLDivElement>(null);
  const { w } = useSize(wrap);
  const uid = useId().replace(/:/g, "");

  const barIndex = MOBILE_BAR.findIndex((n) => isActive(pathname, n.href));
  const elsewhere = barIndex < 0 ? ALL_NAV.find((n) => isActive(pathname, n.href)) : undefined;
  const index = moreOpen || barIndex < 0 ? MOBILE_BAR.length : barIndex;
  const items = [...MOBILE_BAR, elsewhere && !moreOpen ? { ...elsewhere, href: NAV_MORE.href } : NAV_MORE];
  const current = items[index];

  const slot = w ? (w - PAD * 2) / items.length : 0;
  const target = PAD + slot * (index + 0.5);
  const x = useMotionValue(target);
  const ready = useRef(false);
  useEffect(() => {
    if (!w) return;
    if (!ready.current || level === "off") { x.set(target); ready.current = true; return; }
    const a = animate(x, target, tx(level, SPRING.soft) as ValueAnimationTransition<number>);
    return () => a.stop();
  }, [target, w, level, x]);
  const d = useTransform(x, (v) => notchPath(w, H + BLEED, v));
  const bubbleX = useTransform(x, (v) => v - BUBBLE / 2);
  const Icon = current.icon;

  return (
    <nav aria-label="Main" className="no-print fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] md:hidden">
      <div ref={wrap} className="relative" style={{ height: H }}>
        {w > 0 && (
          <svg width={w} height={H + BLEED} className="absolute left-0 top-0 overflow-visible drop-shadow-[0_-6px_16px_rgb(0_0_0/0.18)]" aria-hidden>
            <BarDefs id={uid} />
            <motion.path d={d} fill="rgb(var(--rail))" filter={`url(#${uid}-grain)`} />
            <motion.path d={d} fill={`url(#${uid}-sheen)`} />
            <motion.path d={d} fill="none" stroke="#fff" strokeOpacity="0.09" strokeWidth="1" />
          </svg>
        )}
        {w > 0 && (
          <motion.span aria-hidden style={{ x: bubbleX, width: BUBBLE, height: BUBBLE, top: 4 - BUBBLE / 2 }}
            className={clsx("absolute left-0 grid place-items-center rounded-full text-onpastel shadow-[inset_0_2px_0_rgb(255_255_255/0.55),inset_0_-3px_6px_rgb(0_0_0/0.12),0_8px_14px_rgb(0_0_0/0.3)]", BG[current.color])}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={current.href + current.label} className="grid place-items-center"
                initial={{ scale: 0.4, rotate: -25, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}
                transition={tx(level, SPRING.delight)}>
                <Icon size={23} strokeWidth={2.4} />
              </motion.span>
            </AnimatePresence>
          </motion.span>
        )}
        <ul className="relative flex h-full" style={{ paddingInline: PAD }}>
          {items.map((n, i) => (
            <li key={i} className="flex-1">
              <BarItem item={n} active={i === index} more={i === MOBILE_BAR.length} onMore={() => setMoreOpen(true)} />
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

function BarItem({ item, active, more, onMore }: { item: NavItem; active: boolean; more: boolean; onMore: () => void }) {
  const Icon = more && !active ? NAV_MORE.icon : item.icon;
  const label = more && !active ? NAV_MORE.label : shortLabel(item);
  const body = (
    <>
      <span className={clsx("grid h-7 place-items-center transition-opacity duration-150", active && "opacity-0")} aria-hidden><Icon size={21} strokeWidth={2.1} /></span>
      <span className={clsx("mt-1 max-w-full truncate px-0.5 text-[10.5px] leading-none", active ? "font-extrabold text-onrail" : "font-semibold text-onrail/60")}>{label}</span>
    </>
  );
  const cls = "flex h-full w-full flex-col items-center justify-end pb-3 text-onrail/70 focus-visible:outline-cream";
  if (more) return <button type="button" onClick={onMore} aria-label="More sections" aria-haspopup="dialog" data-tour="more" className={cls}>{body}</button>;
  return <Link href={item.href} aria-label={item.label} aria-current={active ? "page" : undefined} data-tour={`nav${item.href}`} className={cls}>{body}</Link>;
}
