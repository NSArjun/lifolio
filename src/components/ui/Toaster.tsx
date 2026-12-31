"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Undo2, X } from "lucide-react";
import { useUI } from "@/store/ui";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { dist, dur, SPRING, tx } from "@/lib/motion";
import { CharmArt } from "@/components/art/CharmArt";

/** Toast stack. Deletes offer Undo; new charms drop in with a little bounce. */
export function Toaster() {
  const toasts = useUI((s) => s.toasts);
  const dismiss = useUI((s) => s.dismiss);
  const level = useAnimationLevel();
  return (
    <div data-toaster aria-live="polite" className="no-print pointer-events-none fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-1/2 z-[60] flex w-[min(92vw,420px)] -translate-x-1/2 flex-col gap-2 md:bottom-6">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout={level !== "off"}
            initial={{ opacity: 0, y: dist(level, t.kind === "charm" ? -30 : 24), rotate: dist(level, t.kind === "delete" ? -4 : 0), scale: level === "off" ? 1 : 0.96 }}
            animate={{ opacity: 1, y: 0, rotate: 0, scale: 1, transition: tx(level, t.kind === "charm" ? SPRING.delight : SPRING.soft) }}
            exit={{ opacity: 0, y: dist(level, 12), transition: { duration: dur(level, 0.15) } }}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl border-2 border-line bg-paper px-4 py-3 text-sm font-semibold text-ink shadow-hard"
            role="status"
          >
            {t.kind === "charm" && t.charm && (
              <motion.span initial={{ rotate: dist(level, -20), y: dist(level, -10) }} animate={{ rotate: 0, y: 0 }} transition={tx(level, SPRING.delight)}>
                <CharmArt id={t.charm} size={36} />
              </motion.span>
            )}
            <span className="flex-1">{t.message}</span>
            {t.undo && (
              <button type="button" onClick={() => { t.undo!(); dismiss(t.id); }} className="inline-flex items-center gap-1 rounded-full border-2 border-line bg-butter px-3 py-1 text-xs font-bold on-pastel shadow-hard-xs">
                <Undo2 size={14} strokeWidth={2.5} /> Undo
              </button>
            )}
            <button type="button" aria-label="Dismiss" onClick={() => dismiss(t.id)} className="rounded-full p-1 hover:bg-ink/5">
              <X size={14} strokeWidth={2.5} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
