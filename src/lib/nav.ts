import { BookHeart, CalendarRange, Ellipsis, Flame, Gauge, Gem, Grid3x3, House, ListChecks, Mountain, Settings, type LucideIcon } from "lucide-react";
import type { ColorKey } from "@/lib/types";

export interface NavItem { href: string; label: string; icon: LucideIcon; color: ColorKey }

export const NAV_PRIMARY: NavItem[] = [
  { href: "/", label: "Today", icon: House, color: "butter" },
  { href: "/planner", label: "Planner", icon: ListChecks, color: "sky" },
  { href: "/year", label: "2027", icon: CalendarRange, color: "coral" },
  { href: "/pixels", label: "Year in Pixels", icon: Grid3x3, color: "mint" },
];
export const NAV_SECONDARY: NavItem[] = [
  { href: "/habits", label: "Habits", icon: Flame, color: "sage" },
  { href: "/trackers", label: "Trackers", icon: Gauge, color: "sky" },
  { href: "/journal", label: "Journal", icon: BookHeart, color: "bubblegum" },
  { href: "/goals", label: "Goals & Vision", icon: Mountain, color: "butter" },
];
export const NAV_CHARMS: NavItem = { href: "/charms", label: "Charms", icon: Gem, color: "coral" };
export const NAV_SETTINGS: NavItem = { href: "/settings", label: "Settings", icon: Settings, color: "sky" };

export const ALL_NAV = [...NAV_PRIMARY, ...NAV_SECONDARY, NAV_CHARMS, NAV_SETTINGS];

/** Mobile bottom bar: four sections plus "More", which stands in for every other page. */
export const MOBILE_BAR: NavItem[] = [NAV_PRIMARY[0], NAV_PRIMARY[1], NAV_SECONDARY[0], NAV_SECONDARY[2]];
export const NAV_MORE: NavItem = { href: "#more", label: "More", icon: Ellipsis, color: "butter" };

/** Short labels for tight spots (the mobile bar). */
export const shortLabel = (n: NavItem) => (n.href === "/pixels" ? "Pixels" : n.href === "/goals" ? "Goals" : n.label);

/** Static export (Capacitor) serves routes with a trailing slash; compare without it. */
export const normPath = (pathname: string) => pathname.replace(/\/+$/, "") || "/";

export const isActive = (pathname: string, href: string) => {
  const path = normPath(pathname);
  return href === "/" ? path === "/" : path.startsWith(href);
};
