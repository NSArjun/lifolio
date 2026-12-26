"use client";
import clsx from "clsx";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/store";
import { toastDeleted } from "@/store/ui";
import { COLOR_KEYS, type ColorKey } from "@/lib/types";
import { BG } from "@/lib/theme/colors";
import { Section } from "./Section";

interface Item { id: string; name: string; color: ColorKey }

function CategoryList({ title, items, add, update, remove }: { title: string; items: Item[]; add: (i: Omit<Item, "id">) => void; update: (id: string, p: Partial<Item>) => void; remove: (id: string) => () => void }) {
  const [name, setName] = useState("");
  return (
    <div>
      <span className="label">{title}</span>
      <div className="flex flex-wrap gap-2">
        {items.map((c) => (
          <div key={c.id} className={clsx("flex items-center gap-1 rounded-full border-2 border-line py-0.5 pl-1 pr-1.5 on-pastel", BG[c.color])}>
            <button type="button" aria-label={`Change color of ${c.name}`} onClick={() => update(c.id, { color: COLOR_KEYS[(COLOR_KEYS.indexOf(c.color) + 1) % 6] })} className="h-5 w-5 rounded-full border-2 border-line bg-paper/60" title="Tap to change colour" />
            <input aria-label="Category name" className="w-24 bg-transparent px-1 text-sm font-semibold outline-none" value={c.name} onChange={(e) => update(c.id, { name: e.target.value })} />
            <button type="button" aria-label={`Delete ${c.name}`} onClick={() => toastDeleted(c.name, remove(c.id))}><Trash2 size={13} /></button>
          </div>
        ))}
        <form className="flex items-center gap-1" onSubmit={(e) => { e.preventDefault(); if (name.trim()) add({ name: name.trim(), color: COLOR_KEYS[items.length % 6] }); setName(""); }}>
          <input aria-label={`New ${title}`} className="input h-8 w-32 text-sm" placeholder="New…" value={name} onChange={(e) => setName(e.target.value)} />
          <button type="submit" aria-label="Add" className="rounded-full border-2 border-line p-1"><Plus size={14} /></button>
        </form>
      </div>
    </div>
  );
}

export function CategorySettings() {
  const s = useStore();
  return (
    <Section id="categories" title="Categories" description="Colour-code tasks and goals however your brain likes." deco={{ variant: "triangle", color: "mint" }}>
      <CategoryList title="Task categories" items={s.categories} add={s.addCategory} update={s.updateCategory} remove={s.deleteCategory} />
      <CategoryList title="Goal categories" items={s.goalCategories} add={s.addGoalCategory} update={s.updateGoalCategory} remove={s.deleteGoalCategory} />
    </Section>
  );
}
