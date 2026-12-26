"use client";
import { useStore } from "@/store";
import { ListEditor } from "./ListEditor";
import { Section } from "./Section";

export function PromptSettings() {
  const s = useStore();
  return (
    <Section id="prompts" title="Prompts" description="The handwritten nudges on your Intention card and journal pages." deco={{ variant: "wave", color: "bubblegum" }}>
      <div className="grid gap-6 lg:grid-cols-2">
        <ListEditor label="Intention prompts" items={s.intentionPrompts} onChange={s.setIntentionPrompts} placeholder="What would make today…" />
        <ListEditor label="Journal prompts" items={s.journalPrompts} onChange={s.setJournalPrompts} placeholder="Something I noticed…" />
      </div>
    </Section>
  );
}
