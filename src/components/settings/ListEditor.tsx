"use client";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useUI } from "@/store/ui";

/** Editable list of short strings with delete-undo. */
export function ListEditor({ label, items, onChange, placeholder }: { label: string; items: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [draft, setDraft] = useState("");
  const toast = useUI((s) => s.toast);
  return (
    <div>
      <span className="label">{label}</span>
      <ul className="space-y-1.5">
        {items.map((p, i) => (
          <li key={i} className="flex items-center gap-2 rounded-xl border-2 border-line bg-paper px-3 py-1.5">
            <input aria-label={`${label} ${i + 1}`} className="flex-1 bg-transparent text-hand text-xl outline-none" value={p} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
            <button type="button" aria-label="Delete" onClick={() => { const prev = items; onChange(items.filter((_, j) => j !== i)); toast({ message: "Prompt removed", undo: () => onChange(prev), kind: "delete" }); }}>
              <Trash2 size={15} />
            </button>
          </li>
        ))}
      </ul>
      <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) onChange([...items, draft.trim()]); setDraft(""); }}>
        <input aria-label={`New ${label}`} className="input" placeholder={placeholder} value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button type="submit" className="pill bg-paper shadow-hard-sm"><Plus size={14} /> Add</button>
      </form>
    </div>
  );
}
