"use client";
import clsx from "clsx";
import { Upload } from "lucide-react";
import { useRef } from "react";
import { Avatar, AVATAR_PRESET_IDS } from "@/components/brand/Avatar";
import { Field, Segmented } from "@/components/ui/Controls";
import { saveImage } from "@/lib/images";
import type { Weekday } from "@/lib/types";
import type { StepProps } from "./draft";

export function StepProfile({ draft, update }: StepProps) {
  const file = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-6">
      <Field label="What should we call you?">
        <input data-autofocus className="input text-lg" value={draft.name} onChange={(e) => update({ name: e.target.value })} placeholder="Your name" maxLength={40} autoFocus />
      </Field>
      <div>
        <span className="label">Pick an avatar</span>
        <div className="flex flex-wrap items-center gap-3">
          {AVATAR_PRESET_IDS.map((id) => {
            const on = draft.avatar.kind === "preset" && draft.avatar.id === id;
            return (
              <button key={id} type="button" aria-label={`${id} avatar`} aria-pressed={on} onClick={() => update({ avatar: { kind: "preset", id } })} className={clsx("rounded-full transition-transform", on ? "scale-110 shadow-hard-sm ring-2 ring-line ring-offset-2 ring-offset-card" : "hover:-translate-y-0.5")}>
                <Avatar avatar={{ kind: "preset", id }} size={52} />
              </button>
            );
          })}
          {draft.avatar.kind === "upload" && <span className="rounded-full ring-2 ring-line ring-offset-2 ring-offset-card"><Avatar avatar={draft.avatar} size={52} /></span>}
          <button type="button" onClick={() => file.current?.click()} className="flex h-[52px] w-[52px] items-center justify-center rounded-full border-2 border-dashed border-line hover:bg-ink/5" aria-label="Upload a photo">
            <Upload size={18} />
          </button>
          <input
            ref={file}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) update({ avatar: { kind: "upload", imageKey: await saveImage(f, 400) } });
            }}
          />
        </div>
      </div>
      <div>
        <span className="label">Your week starts on</span>
        <Segmented<string>
          label="Week start"
          value={String(draft.weekStartsOn)}
          onChange={(v) => update({ weekStartsOn: Number(v) as Weekday })}
          options={[{ value: "1", label: "Monday" }, { value: "0", label: "Sunday" }, { value: "6", label: "Saturday" }]}
        />
      </div>
    </div>
  );
}
