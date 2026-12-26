"use client";
import { Eye, RotateCcw } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useStore } from "@/store";
import { useIsMobile } from "@/lib/hooks/useMediaQuery";
import { CARDS } from "./cards/registry";

/** Side drawer: hidden cards to bring back, plus reset. */
export function LayoutDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const bp = useIsMobile() ? "mobile" : "desktop";
  const layout = useStore((s) => s.settings.layout[bp]);
  const setLayout = useStore((s) => s.setLayout);
  const resetLayout = useStore((s) => s.resetLayout);
  const hidden = layout.filter((i) => i.hidden);
  return (
    <Modal open={open} onClose={onClose} variant="drawer" title="Cards">
      <p className="mb-4 text-sm text-muted">Drag cards by their handle, pick S / M / L, or hide the ones you don&apos;t need. Saved separately for {bp === "mobile" ? "phone" : "desktop"}.</p>
      <h3 className="label">Hidden</h3>
      <ul className="mb-6 space-y-2">
        {hidden.map((i) => (
          <li key={i.id} className="flex items-center justify-between rounded-xl border-2 border-line bg-paper px-3 py-2">
            <span className="font-semibold">{CARDS[i.id].name}</span>
            <Button size="sm" icon={<Eye size={14} />} onClick={() => setLayout(bp, layout.map((x) => (x.id === i.id ? { ...x, hidden: false } : x)))}>Show</Button>
          </li>
        ))}
        {!hidden.length && <li className="text-hand text-xl text-muted">Every card is showing.</li>}
      </ul>
      <Button variant="coral" icon={<RotateCcw size={14} />} onClick={() => resetLayout(bp)}>Reset layout</Button>
    </Modal>
  );
}
