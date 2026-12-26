"use client";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import { useAnimationLevel } from "@/lib/hooks/useAnimationLevel";
import { dist, dur, SPRING, tx } from "@/lib/motion";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  width?: string;
  /** "sheet" slides up from the bottom (mobile-style). */
  variant?: "dialog" | "sheet" | "drawer";
  footer?: ReactNode;
  labelledBy?: string;
}

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/** Accessible modal: focus trap, Escape to close, restores focus on close. */
export function Modal({ open, onClose, title, children, width = "max-w-lg", variant = "dialog", footer }: ModalProps) {
  const level = useAnimationLevel();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => {
      if (panel.current?.contains(document.activeElement)) return; // an autoFocus field already has it
      const el = panel.current?.querySelector<HTMLElement>("[data-autofocus]") ?? panel.current?.querySelector<HTMLElement>(FOCUSABLE);
      el?.focus();
    }, 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onClose(); }
      if (e.key === "Tab" && panel.current) {
        const els = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE));
        if (!els.length) return;
        const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); document.removeEventListener("keydown", onKey); prev?.focus?.(); };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;
  const from = variant === "sheet" ? { y: dist(level, 60) } : variant === "drawer" ? { x: dist(level, 60) } : { y: dist(level, 16), scale: level === "off" ? 1 : 0.98 };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={clsx("fixed inset-0 z-50 flex", variant === "sheet" ? "items-end justify-center" : variant === "drawer" ? "justify-end" : "items-center justify-center p-4")}>
          <motion.div
            className="absolute inset-0 bg-ink/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: dur(level, 0.18) }}
            onClick={onClose}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === "string" ? title : undefined}
            className={clsx(
              "relative flex max-h-[92vh] w-full flex-col border-2 border-line bg-card shadow-hard-lg",
              variant === "sheet" ? "rounded-t-[28px] pb-[env(safe-area-inset-bottom)]" : variant === "drawer" ? "h-full max-h-none max-w-sm rounded-l-[28px]" : clsx("rounded-[24px]", width),
            )}
            initial={{ opacity: level === "off" ? 1 : 0, ...from }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, ...from, transition: { duration: dur(level, 0.14) } }}
            transition={tx(level, SPRING.soft)}
          >
            {(title || variant !== "sheet") && (
              <div className="flex items-center justify-between gap-3 border-b-2 border-line px-5 py-4">
                <h2 className="font-display text-xl font-extrabold">{title}</h2>
                <button type="button" onClick={onClose} aria-label="Close" className="rounded-full border-2 border-line p-1.5 hover:bg-ink/5">
                  <X size={16} strokeWidth={2.5} />
                </button>
              </div>
            )}
            <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
            {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t-2 border-line px-5 py-3">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
