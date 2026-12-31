"use client";
import { useEffect } from "react";
import { useStore } from "@/store";
import { useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { paletteVars } from "@/lib/theme/palettes";
import { syncSystemBars } from "@/lib/systemBars";

/** Mirrors theme settings onto <html>: dark class, palette vars, font size, animation level. */
export function ThemeApplier() {
  const { theme, palette, customAccent, fontSize, animationLevel } = useStore((s) => s.settings);
  const systemDark = useMediaQuery("(prefers-color-scheme: dark)");
  const dark = theme === "dark" || (theme === "system" && systemDark);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("dark", dark);
    html.style.colorScheme = dark ? "dark" : "light";
    html.dataset.font = fontSize;
    html.dataset.anim = animationLevel;
    html.dataset.palette = palette;
    for (const [k, v] of Object.entries(paletteVars(palette, dark, customAccent))) html.style.setProperty(k, v);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#161514" : "#FBF5E6");
    syncSystemBars(dark);
    try { localStorage.setItem("lifolio-theme", dark ? "dark" : "light"); } catch {}
  }, [dark, palette, customAccent, fontSize, animationLevel]);

  return null;
}

/** Runs before paint to avoid a light flash for dark-mode users. */
export const themeBootScript = `try{if(localStorage.getItem("lifolio-theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;
