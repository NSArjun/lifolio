"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useUI } from "@/store/ui";
import { Button } from "@/components/ui/Button";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { SPRING, tx } from "@/lib/motion";

interface Stop {
  /** `data-tour` ids to try in order; the first visible one is spotlit. */
  targets: string[];
  title: string;
  body: string;
}

const STOPS: Stop[] = [
  { targets: ["nav/"], title: "Today", body: "Your day at a glance: a quote, today's plans, habits and trackers. Tap “Edit layout” on the page to rearrange the cards." },
  { targets: ["quickadd", "quickadd-desktop"], title: "Quick add", body: "Add anything from anywhere: “Dentist tomorrow 4pm”, “read 20 pages”, “log water 2”. On a computer, press Ctrl/⌘ K." },
  { targets: ["nav/planner"], title: "Planner", body: "Plan your week, month or a single day. Drag plans between days, and do a Weekly Reset on Sundays." },
  { targets: ["nav/habits"], title: "Habits", body: "Tick habits off, grow streaks and see what's working in Insights. A day off is never a miss." },
  { targets: ["nav/journal"], title: "Journal", body: "A page a day, with stickers, photos and doodles. You can go back and fill in any past day too." },
  { targets: ["more", "nav/charms"], title: "Everything else", body: "Your 2027 calendar, Year in Pixels, trackers, goals and the Charm Box live here. Settings has themes and a 30-day recycle bin." },
];

const PAD = 8;
type Rect = { top: number; left: number; width: number; height: number };

function findTarget(ids: string[]): HTMLElement | null {
  for (const id of ids) {
    for (const el of Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${id}"]`))) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return el;
    }
  }
  return null;
}

/** A skippable, six-stop spotlight tour of the main sections. */
export function AppTour() {
  const open = useUI((s) => s.tourOpen);
  const setOpen = useUI((s) => s.setTourOpen);
  const level = useAnimationLevel();
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [view, setView] = useState({ w: 0, h: 0 });
  const next = useRef<HTMLButtonElement>(null);
  const stop = STOPS[step];

  const measure = useCallback(() => {
    setView({ w: window.innerWidth, h: window.innerHeight });
    const el = findTarget(stop.targets);
    if (!el) return setRect(null);
    const r = el.getBoundingClientRect();
    setRect({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 });
  }, [stop]);

  useLayoutEffect(() => { if (open) measure(); }, [open, measure]);
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(measure, 350); // after the nav bubble settles
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    next.current?.focus();
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); window.removeEventListener("scroll", measure, true); };
  }, [open, measure, step]);

  const close = useCallback(() => { setOpen(false); setStep(0); }, [setOpen]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setStep((s) => Math.min(STOPS.length - 1, s + 1));
      if (e.key === "ArrowLeft") setStep((s) => Math.max(0, s - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open) return null;
  const last = step === STOPS.length - 1;
  const { w: vw, h: vh } = view;
  const cardW = Math.min(340, vw - 24);
  const centerX = (r: Rect) => Math.min(vw - cardW - 12, Math.max(12, r.left + r.width / 2 - cardW / 2));
  // Beside the spotlight: right of the desktop rail, otherwise above or below it.
  const card = !rect ? { top: vh / 2 - 110, left: (vw - cardW) / 2 }
    : rect.left < 120 && vw >= 768 ? { top: Math.min(vh - 260, Math.max(12, rect.top + rect.height / 2 - 110)), left: rect.left + rect.width + 26 }
    : rect.top > vh / 2 ? { top: Math.max(12, rect.top - 236), left: centerX(rect) }
    : { top: rect.top + rect.height + 16, left: centerX(rect) };
  const t = tx(level, SPRING.soft);

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {/* The dimmed page doesn't respond; the tour is driven by its own buttons. */}
      <div className="absolute inset-0" />
      <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <mask id="tour-hole">
            <rect width="100%" height="100%" fill="#fff" />
            {rect && <motion.rect rx="22" fill="#000" initial={false} animate={{ x: rect.left, y: rect.top, width: rect.width, height: rect.height }} transition={t} />}
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="rgb(18 16 14 / 0.68)" mask="url(#tour-hole)" />
        {rect && <motion.rect rx="22" fill="none" stroke="rgb(var(--cream))" strokeWidth="3" initial={false} animate={{ x: rect.left, y: rect.top, width: rect.width, height: rect.height }} transition={t} />}
      </svg>
      <motion.div className="absolute rounded-card border-2 border-line bg-card p-5 shadow-hard-lg" style={{ width: cardW }}
        initial={false} animate={card} transition={t}>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted">Tour · {step + 1} of {STOPS.length}</span>
          <button type="button" onClick={close} className="flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold text-muted hover:bg-ink/5" aria-label="Skip the tour"><X size={13} /> Skip</button>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: level === "off" ? 0 : 0.18 }}>
            <h2 id="tour-title" className="font-display text-2xl font-extrabold">{stop.title}</h2>
            <p className="mt-1 text-sm leading-relaxed">{stop.body}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-4 flex items-center gap-2">
          <div className="flex gap-1" aria-hidden>
            {STOPS.map((_, i) => <span key={i} className={`h-2 rounded-full border-[1.5px] border-line transition-all ${i === step ? "w-5 bg-ink" : i < step ? "w-2 bg-sage" : "w-2 bg-paper"}`} />)}
          </div>
          <div className="ml-auto flex gap-1.5">
            {step > 0 && <Button size="sm" variant="ghost" icon={<ArrowLeft size={14} />} onClick={() => setStep(step - 1)}>Back</Button>}
            <Button ref={next} size="sm" variant="ink" onClick={() => (last ? close() : setStep(step + 1))}>
              {last ? "Start exploring" : "Next"} {!last && <ArrowRight size={14} />}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
