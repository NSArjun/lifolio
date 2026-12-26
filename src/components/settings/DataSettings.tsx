"use client";
import { Download, FileText, Trash2, Upload, Wand2 } from "lucide-react";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { exportJSON, useStore } from "@/store";
import { useUI } from "@/store/ui";
import { download, journalToMarkdown } from "@/lib/export";
import { todayISO } from "@/lib/date";
import { buildDemoData } from "@/lib/demo";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Section } from "./Section";

export function DataSettings() {
  const file = useRef<HTMLInputElement>(null);
  const toast = useUI((s) => s.toast);
  const router = useRouter();
  const [confirm, setConfirm] = useState<null | "reset" | "demo">(null);

  const onImport = async (f: File) => {
    try {
      const res = useStore.getState().importData(JSON.parse(await f.text()));
      toast({ message: res.ok ? "Imported. Welcome back!" : res.error });
    } catch {
      toast({ message: "That file couldn't be read as JSON." });
    }
  };

  return (
    <Section id="data" title="Your data" description="Everything is stored locally on this device (photos in IndexedDB). Export often if it matters to you." deco={{ variant: "triangle", color: "sky" }}>
      <div className="flex flex-wrap gap-2">
        <Button variant="mint" icon={<Download size={15} />} onClick={() => download(`lifolio-${todayISO()}.json`, exportJSON())}>Export JSON</Button>
        <Button icon={<Upload size={15} />} onClick={() => file.current?.click()}>Import JSON</Button>
        <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport(f); e.target.value = ""; }} />
        <Button icon={<FileText size={15} />} onClick={() => { const s = useStore.getState(); download(`lifolio-journal-${todayISO()}.md`, journalToMarkdown(s.journal, s.dayLogs, s.moodScale), "text/markdown"); }}>Export journal (.md)</Button>
        <Button variant="butter" icon={<Wand2 size={15} />} onClick={() => setConfirm("demo")}>Load demo data</Button>
        <Button variant="coral" icon={<Trash2 size={15} />} onClick={() => setConfirm("reset")}>Reset everything</Button>
      </div>
      <p className="text-xs text-muted">Photos aren&apos;t included in the JSON export; they stay in this browser.</p>

      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm === "reset" ? "Reset everything?" : "Replace with demo data?"}
        footer={
          <>
            <Button onClick={() => setConfirm(null)}>Cancel</Button>
            <Button
              variant={confirm === "reset" ? "coral" : "butter"}
              onClick={() => {
                const s = useStore.getState();
                if (confirm === "reset") { s.resetAll(); router.replace("/onboarding"); }
                else { s.replaceAll(buildDemoData(undefined, { settings: s.settings })); toast({ message: "Demo data loaded." }); }
                setConfirm(null);
              }}
            >
              {confirm === "reset" ? "Yes, erase it all" : "Load demo"}
            </Button>
          </>
        }
      >
        <p>{confirm === "reset" ? "This permanently deletes every task, habit, tracker, journal page and setting on this device. Export first if you might want it back." : "Your current data will be replaced with sample content. Export first if you want to keep it."}</p>
      </Modal>
    </Section>
  );
}
