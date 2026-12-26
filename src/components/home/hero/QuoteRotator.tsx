"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Heart, Shuffle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/store";
import { BUILTIN_QUOTES, NIGHT_QUOTE } from "@/lib/presets/quotes";
import { getQuoteOfDay, getQuotePool } from "@/lib/selectors";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { dist, dur, EASE } from "@/lib/motion";
import type { ISODate } from "@/lib/types";

const ctrl = "rounded-full border-2 border-line bg-paper p-1 transition-transform hover:-translate-y-px active:translate-y-px";

/** Quote of the day, then a gentle rotation (crossfade + slight slide). Hover pauses. */
export function QuoteRotator({ date, night }: { date: ISODate; night: boolean }) {
  const level = useAnimationLevel();
  const mine = useStore((s) => s.quotes);
  const favorites = useStore((s) => s.favoriteQuotes);
  const sources = useStore((s) => s.settings.quoteSources);
  const seconds = useStore((s) => s.settings.quoteRotationSec);
  const toggleFav = useStore((s) => s.toggleFavoriteQuote);
  const pool = useMemo(() => getQuotePool([...BUILTIN_QUOTES, ...mine], sources, favorites), [mine, sources, favorites]);
  const start = getQuoteOfDay(pool, date).index;
  const [offset, setOffset] = useState(0);
  const [paused, setPaused] = useState(false);
  const [showNight, setShowNight] = useState(night);

  useEffect(() => { setOffset(0); }, [date, pool.length]);
  useEffect(() => {
    if (paused || pool.length < 2) return;
    const t = setInterval(() => { setShowNight(false); setOffset((o) => o + 1); }, Math.max(4, seconds) * 1000);
    return () => clearInterval(t);
  }, [paused, seconds, pool.length]);

  const q = showNight ? NIGHT_QUOTE : pool[(start + offset) % Math.max(1, pool.length)];
  if (!q) return null;
  const fav = favorites.includes(q.id);
  const step = (n: number) => { setShowNight(false); setOffset((o) => (o + n + pool.length) % pool.length); };

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="relative min-h-[4.75rem] md:min-h-[5.5rem]" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.blockquote
            key={q.id}
            initial={{ opacity: 0, y: dist(level, 8) }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: dist(level, -6) }}
            transition={{ duration: dur(level, 0.35), ease: EASE.out }}
          >
            <p className="text-hand text-[28px] font-bold leading-[1.1] md:text-[34px]">“{q.text}”</p>
            {q.author && <footer className="mt-1 text-sm font-medium text-muted">— {q.author}</footer>}
          </motion.blockquote>
        </AnimatePresence>
      </div>
      <div className="mt-2 flex items-center gap-1.5">
        <button type="button" className={ctrl} aria-label="Previous quote" onClick={() => step(-1)}><ChevronLeft size={14} strokeWidth={2.5} /></button>
        <button type="button" className={ctrl} aria-label="Next quote" onClick={() => step(1)}><ChevronRight size={14} strokeWidth={2.5} /></button>
        <button type="button" className={ctrl} aria-label="Shuffle quote" onClick={() => step(1 + Math.floor(Math.random() * Math.max(1, pool.length - 1)))}><Shuffle size={14} strokeWidth={2.5} /></button>
        {q.id !== NIGHT_QUOTE.id && (
          <button type="button" className={ctrl} aria-label={fav ? "Unfavourite quote" : "Favourite quote"} aria-pressed={fav} onClick={() => toggleFav(q.id)}>
            <Heart size={14} strokeWidth={2.5} className={fav ? "fill-bubblegum" : ""} />
          </button>
        )}
      </div>
    </div>
  );
}
