"use client";
import { format } from "date-fns";
import { RotateCcw, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useStore } from "@/store";
import { useUI } from "@/store/ui";
import { daysLeft, liveTrash, TRASH_DAYS, TRASH_NOUN } from "@/store/trash";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Section } from "./Section";

export function TrashSettings() {
  const trash = useStore((s) => s.trash);
  const toast = useUI((s) => s.toast);
  const [confirm, setConfirm] = useState(false);
  const items = useMemo(() => liveTrash(trash), [trash]);

  const restore = (id: string, label: string) => {
    const r = useStore.getState().restoreFromTrash(id);
    toast({ message: r === "needs-goal" ? "Restore its goal first, then this step." : `Restored “${label}”` });
  };

  return (
    <Section id="trash" title="Recycle bin" description={`Anything you delete waits here for ${TRASH_DAYS} days before it's gone for good.`} deco={{ variant: "wave", color: "bubblegum" }}>
      {items.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-ink/20 px-4 py-6 text-center text-sm text-muted">The bin is empty.</p>
      ) : (
        <>
          <ul className="divide-y-2 divide-ink/10 overflow-hidden rounded-2xl border-2 border-ink bg-paper">
            {items.map((t) => {
              const left = daysLeft(t);
              return (
                <li key={t.id} className="flex items-center gap-3 px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{t.label}</p>
                    <p className="text-xs text-muted">
                      {TRASH_NOUN[t.kind]} · deleted {format(new Date(t.deletedAt), "MMM d")} ·{" "}
                      <span className={left <= 3 ? "font-semibold text-coral-deep" : undefined}>{left === 1 ? "1 day left" : `${left} days left`}</span>
                    </p>
                  </div>
                  <Button size="sm" variant="mint" icon={<RotateCcw size={14} />} onClick={() => restore(t.id, t.label)}>Restore</Button>
                  <Button size="icon-sm" variant="ghost" shadow={0} aria-label={`Delete ${t.label} forever`} onClick={() => useStore.getState().purgeTrash(t.id)}><Trash2 size={15} /></Button>
                </li>
              );
            })}
          </ul>
          <div className="flex justify-end">
            <Button size="sm" variant="coral" icon={<Trash2 size={14} />} onClick={() => setConfirm(true)}>Empty bin</Button>
          </div>
        </>
      )}
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Empty the recycle bin?"
        footer={
          <>
            <Button onClick={() => setConfirm(false)}>Cancel</Button>
            <Button variant="coral" onClick={() => { useStore.getState().emptyTrash(); setConfirm(false); }}>Delete forever</Button>
          </>
        }
      >
        <p className="text-sm">{items.length === 1 ? "1 item" : `${items.length} items`} will be deleted permanently. This can&apos;t be undone.</p>
      </Modal>
    </Section>
  );
}
