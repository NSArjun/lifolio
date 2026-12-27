import { BookHeart, CalendarDays, CalendarRange, Flame, Gauge, Grid3x3, House, Mountain, Package, Settings, type LucideIcon } from "lucide-react";
import type { ColorKey } from "@/lib/types";

export interface NavItem { href: string; label: string; icon: LucideIcon; color: ColorKey }

export const NAV_PRIMARY: NavItem[] = [
  { href: "/", label: "Today", icon: House, color: "butter" },
  { href: "/planner", label: "Planner", icon: CalendarDays, color: "sky" },
  { href: "/year", label: "2027", icon: CalendarRange, color: "coral" },
  { href: "/pixels", label: "Year in Pixels", icon: Grid3x3, color: "bubblegum" },
];
export const NAV_SECONDARY: NavItem[] = [
  { href: "/habits", label: "Habits", icon: Flame, color: "sage" },
  { href: "/trackers", label: "Trackers", icon: Gauge, color: "mint" },
  { href: "/journal", label: "Journal", icon: BookHeart, color: "bubblegum" },
  { href: "/goals", label: "Goals & Vision", icon: Mountain, color: "butter" },
];
export const NAV_CHARMS: NavItem = { href: "/charms", label: "Charms", icon: Package, color: "coral" };
export const NAV_SETTINGS: NavItem = { href: "/settings", label: "Settings", icon: Settings, color: "sky" };

export const ALL_NAV = [...NAV_PRIMARY, ...NAV_SECONDARY, NAV_CHARMS, NAV_SETTINGS];

/** Mobile bottom bar: 4 icons around the FAB; everything else lives in "More". */
export const MOBILE_BAR = { left: [NAV_PRIMARY[0], NAV_PRIMARY[1]], right: [NAV_SECONDARY[0]] };

/** Static export (Capacitor) serves routes with a trailing slash; compare without it. */
export const normPath = (pathname: string) => pathname.replace(/\/+$/, "") || "/";

export const isActive = (pathname: string, href: string) => {
  const path = normPath(pathname);
  return href === "/" ? path === "/" : path.startsWith(href);
};
