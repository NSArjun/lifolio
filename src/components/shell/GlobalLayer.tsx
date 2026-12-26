"use client";
import { useEffect } from "react";
import { useUI } from "@/store/ui";
import { onKonamiKey } from "@/lib/eggs";

/** App-wide listeners and overlays (shortcuts, eggs, Quick Add, celebrations). */
export function GlobalLayer() {
  const openQuickAdd = useUI((s) => s.openQuickAdd);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openQuickAdd();
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag !== "INPUT" && tag !== "TEXTAREA" && !(e.target as HTMLElement)?.isContentEditable) onKonamiKey(e);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openQuickAdd]);
  return null;
}
