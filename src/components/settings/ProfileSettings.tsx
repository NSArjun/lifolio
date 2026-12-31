"use client";
import clsx from "clsx";
import Link from "next/link";
import { RotateCcw, Upload } from "lucide-react";
import { useRef } from "react";
import { Avatar, AVATAR_PRESET_IDS } from "@/components/brand/Avatar";
import { Field, Segmented } from "@/components/ui/Controls";
import { Button } from "@/components/ui/Button";
import { useStore } from "@/store";
import { saveImage } from "@/lib/images";
import type { Weekday } from "@/lib/types";
import { WEEKDAY_LONG } from "@/lib/date";
import { Section } from "./Section";
import { syncEnabled } from "@/lib/sync/config";

export function ProfileSettings() {
  const profile = useStore((s) => s.profile);
  const settings = useStore((s) => s.settings);
  const setProfile = useStore((s) => s.setProfile);
  const setSettings = useStore((s) => s.setSettings);
  const file = useRef<HTMLInputElement>(null);
  const [bm, bd] = (profile.birthday ?? "-").split("-");

  return (
    <Section id="profile" title="You" description={syncEnabled ? "The basics. Only you can see these: they sync privately to your account." : "The basics. Lifolio never sends any of this anywhere — it lives on this device."} deco={{ variant: "blob", color: "bubblegum" }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name"><input className="input" value={profile.name} onChange={(e) => setProfile({ name: e.target.value })} maxLength={40} /></Field>
        <Field label="Birthday (optional)">
          <div className="flex gap-2">
            <select aria-label="Birthday month" className="input" value={bm} onChange={(e) => setProfile({ birthday: e.target.value ? `${e.target.value}-${bd && bd !== "" ? bd : "01"}` : undefined })}>
              <option value="">Month</option>
              {Array.from({ length: 12 }, (_, i) => <option key={i} value={String(i + 1).padStart(2, "0")}>{new Date(2027, i, 1).toLocaleString("en", { month: "long" })}</option>)}
            </select>
            <select aria-label="Birthday day" className="input w-24" value={bd ?? ""} disabled={!bm} onChange={(e) => setProfile({ birthday: `${bm}-${e.target.value}` })}>
              {Array.from({ length: 31 }, (_, i) => <option key={i} value={String(i + 1).padStart(2, "0")}>{i + 1}</option>)}
            </select>
          </div>
        </Field>
      </div>
      <div>
        <span className="label">Avatar</span>
        <div className="flex flex-wrap items-center gap-3">
          {AVATAR_PRESET_IDS.map((id) => {
            const on = profile.avatar.kind === "preset" && profile.avatar.id === id;
            return (
              <button key={id} type="button" aria-label={`${id} avatar`} aria-pressed={on} onClick={() => setProfile({ avatar: { kind: "preset", id } })} className={clsx("rounded-full", on && "ring-2 ring-line ring-offset-2 ring-offset-card")}>
                <Avatar avatar={{ kind: "preset", id }} size={44} />
              </button>
            );
          })}
          {profile.avatar.kind === "upload" && <span className="rounded-full ring-2 ring-line ring-offset-2 ring-offset-card"><Avatar avatar={profile.avatar} size={44} /></span>}
          <Button size="sm" icon={<Upload size={14} />} onClick={() => file.current?.click()}>Upload</Button>
          <input ref={file} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setProfile({ avatar: { kind: "upload", imageKey: await saveImage(f, 400) } }); }} />
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-6">
        <Field label="Week starts on">
          <select className="input w-44" value={settings.weekStartsOn} onChange={(e) => setSettings({ weekStartsOn: Number(e.target.value) as Weekday })}>
            {WEEKDAY_LONG.map((d, i) => <option key={d} value={i}>{d}</option>)}
          </select>
        </Field>
        <div>
          <span className="label">Time format</span>
          <Segmented label="Time format" value={settings.timeFormat} onChange={(v) => setSettings({ timeFormat: v })} options={[{ value: "12h", label: "12h" }, { value: "24h", label: "24h" }]} />
        </div>
        <Link href="/onboarding" className="pill bg-paper shadow-hard-sm"><RotateCcw size={14} /> Re-run onboarding</Link>
      </div>
    </Section>
  );
}
