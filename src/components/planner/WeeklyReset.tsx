"use client";
import { ArrowRight, Inbox } from "lucide-react";
import { useEffect, useState } from "react";
import type { ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { addDaysISO, weekOf, WEEKDAY_LONG } from "@/lib/date";
import { getTasksForDate, isTaskDone } from "@/lib/selectors";
import { unlockWithToast } from "@/lib/eggs";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Controls";

/** Review last week, roll unfinished plans along, pick next week's top 3. */
export function WeeklyReset({ open, onClose, today }: { open: boolean; onClose: () => void; today: ISODate }) {
  const weekStart = useStore((s) => s.settings.weekStartsOn);
  const tasks = useStore((s) => s.tasks);
  const moveTask = useStore((s) => s.moveTask);
  const save = useStore((s) => s.saveWeeklyReset);
  const thisWeek = weekOf(today, weekStart);
  const nextStart = today === thisWeek[0] ? thisWeek[0] : addDaysISO(thisWeek[0], 7);
  const lastWeek = weekOf(addDaysISO(nextStart, -7), weekStart);
  const existing = useStore((s) => s.weeklyResets[nextStart]);
  const [top3, setTop3] = useState(["", "", ""]);
  const [reflection, setReflection] = useState("");

  useEffect(() => {
    if (!open) return;
    setTop3(existing?.top3?.length ? [...existing.top3, "", "", ""].slice(0, 3) : ["", "", ""]);
    setReflection(existing?.reflection ?? "");
  }, [open, existing]);

  let done = 0;
  const unfinished: { id: string; title: string; date: ISODate }[] = [];
  for (const d of lastWeek) for (const t of getTasksForDate(tasks, d)) {
    if (isTaskDone(t, d)) done++;
    else if (t.recurrence.type === "none") unfinished.push({ id: t.id, title: t.title, date: d });
  }

  const finish = () => {
    save({ weekStart: nextStart, top3: top3.map((s) => s.trim()).filter(Boolean), reflection: reflection.trim(), completedAt: new Date().toISOString() });
    unlockWithToast("broom");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} width="max-w-xl" title={`${WEEKDAY_LONG[weekStart]} reset`}
      footer={<div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>Not now</Button><Button variant="ink" onClick={finish}>Start the week</Button></div>}>
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border-2 border-line bg-mint p-3 on-pastel">
            <p className="font-display text-4xl font-extrabold tabular-nums">{done}</p>
            <p className="text-sm font-bold">done last week</p>
          </div>
          <div className="rounded-2xl border-2 border-line bg-butter p-3 on-pastel">
            <p className="font-display text-4xl font-extrabold tabular-nums">{unfinished.length}</p>
            <p className="text-sm font-bold">still open</p>
          </div>
        </div>
        {unfinished.length > 0 && (
          <div>
            <p className="label mb-2">Roll these along</p>
            <ul className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
              {unfinished.map((u) => (
                <li key={u.id} className="flex items-center gap-2 rounded-xl border-2 border-line bg-paper px-3 py-1.5">
                  <span className="flex-1 truncate text-sm font-semibold">{u.title}</span>
                  <button type="button" className="pill bg-sky py-0.5 text-xs on-pastel" onClick={() => moveTask(u.id, addDaysISO(u.date, 7))} aria-label={`Move ${u.title} to next week`}>
                    <ArrowRight size={13} /> Next week
                  </button>
                  <button type="button" className="pill bg-card py-0.5 text-xs" onClick={() => moveTask(u.id, null)} aria-label={`Move ${u.title} to the Inbox`}>
                    <Inbox size={13} /> Inbox
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <p className="label mb-2">Next week&apos;s top 3</p>
          <div className="space-y-2">
            {top3.map((v, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-line bg-bubblegum font-display font-extrabold on-pastel">{i + 1}</span>
                <input className="input flex-1" value={v} aria-label={`Priority ${i + 1}`} placeholder={["The one that matters most", "Something you'll be glad you did", "A small win"][i]}
                  onChange={(e) => setTop3(top3.map((x, j) => (j === i ? e.target.value : x)))} />
              </div>
            ))}
          </div>
        </div>
        <Field label="One line on last week">
          <input className="input w-full font-hand text-xl" value={reflection} onChange={(e) => setReflection(e.target.value)} placeholder="What went well, or what you learned" />
        </Field>
      </div>
    </Modal>
  );
}
