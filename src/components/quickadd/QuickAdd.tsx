"use client";
import { Command, defaultFilter } from "cmdk";
import { ArrowLeft, BookHeart, CalendarPlus, Check, Coffee, CornerDownLeft, Gauge, Mountain } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Tracker } from "@/lib/types";
import { useStore } from "@/store";
import { useUI } from "@/store/ui";
import { useToday } from "@/lib/hooks/useNow";
import { parseQuick } from "@/lib/parse";
import { getHabitsDue, isHabitDone, isTrackerDue } from "@/lib/selectors";
import { ALL_NAV } from "@/lib/nav";
import { brewCoffee } from "@/lib/eggs";
import { Modal } from "@/components/ui/Modal";
import { TrackerWidget } from "@/components/trackers/TrackerWidget";
import { appendJournalLine, describePlan } from "./actions";

const item = "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold data-[selected=true]:bg-butter/60 data-[selected=true]:outline data-[selected=true]:outline-2 data-[selected=true]:outline-line";
/** Typed-text actions ("__…") always show but rank below real matches; the coffee line ranks first. */
const filter = (value: string, search: string, keywords?: string[]) =>
  value.startsWith("__coffee") ? 2 : value.startsWith("__") ? 0.05 : defaultFilter!(value, search, keywords);
const group = "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted";

/** Cmd/Ctrl+K: add a plan, tick a habit, log a tracker, write a line, add a goal step, or jump anywhere. */
export function QuickAdd() {
  const { quickAddOpen: open, closeQuickAdd: close } = useUI();
  const [tracker, setTracker] = useState<Tracker | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (open) { setTracker(null); setMounted(true); return; }
    const t = setTimeout(() => setMounted(false), 300); // keep content through the exit animation
    return () => clearTimeout(t);
  }, [open]);
  return (
    <Modal open={open} onClose={close} width="max-w-xl" title={tracker ? <button type="button" onClick={() => setTracker(null)} className="flex items-center gap-2"><ArrowLeft size={18} /> {tracker.name}</button> : "Quick add"}>
      {(open || mounted) && <Body tracker={tracker} setTracker={setTracker} />}
    </Modal>
  );
}

function Body({ tracker, setTracker }: { tracker: Tracker | null; setTracker: (t: Tracker | null) => void }) {
  const { quickAddSeed: seed, closeQuickAdd: close, toast } = useUI();
  const router = useRouter();
  const today = useToday();
  const s = useStore();
  const [q, setQ] = useState(seed);

  const text = q.trim();
  const parsed = parseQuick(text, today);
  const habits = getHabitsDue(s.habits.filter((h) => !h.archived), today);
  const trackers = s.trackers.filter((t) => !t.archived && isTrackerDue(t, today));
  const goals = s.goals.filter((g) => !g.completedAt);
  const isCoffee = s.settings.easterEggs && /^(a )?(coffee|cup of coffee|brew coffee)$/i.test(text);
  const done = (msg: string) => { toast({ message: msg }); close(); };

  const addPlan = () => {
    if (!parsed.title) return;
    s.addTask({ title: parsed.title, date: parsed.date === undefined ? today : parsed.date, time: parsed.time, duration: parsed.duration ?? (parsed.time ? 30 : undefined) });
    done(`Added to ${describePlan(parsed, today, s.settings.timeFormat)}`);
  };

  // A command (habit, tracker, page) that matches well beats "add this as a plan".
  const strongMatch = !!text && [...habits.map((h) => `habit ${h.name}`), ...trackers.map((t) => `log ${t.name}`), ...ALL_NAV.map((n) => `go ${n.label}`)]
    .some((v) => defaultFilter!(v, text) > 0.3);
  const addGroup = text ? (
      <Command.Group heading="Add" className={group}>
        {isCoffee && (
          <Command.Item value="__coffee" className={item} onSelect={() => { brewCoffee(today); close(); router.push("/"); }}>
            <Coffee size={18} /> Brew a coffee
          </Command.Item>
        )}
        <Command.Item value={`__plan ${text}`} className={item} onSelect={addPlan} disabled={!parsed.title}>
          <CalendarPlus size={18} /><span className="flex-1 truncate">{parsed.time ? "Event" : "Plan"}: {parsed.title || "…"}</span>
          <span className="shrink-0 text-xs text-muted">{describePlan(parsed, today, s.settings.timeFormat)}</span>
        </Command.Item>
        <Command.Item value={`__journal ${text}`} className={item} onSelect={() => { appendJournalLine(today, text); done("Written in today's journal"); }}>
          <BookHeart size={18} /><span className="truncate">Journal: “{text}”</span>
        </Command.Item>
        {goals.slice(0, 4).map((g) => (
          <Command.Item key={g.id} value={`__goal ${g.id} ${text}`} className={item}
            onSelect={() => { s.addStep(g.id, { text: parsed.title || text, month: parsed.date ? Number(parsed.date.slice(5, 7)) - 1 : undefined }); done(`Step added to ${g.title}`); }}>
            <Mountain size={18} /><span className="truncate">Step for <b>{g.title}</b>: {parsed.title || text}</span>
          </Command.Item>
        ))}
      </Command.Group>
  ) : null;

  return (
    <>
      {tracker ? (
        <div className="py-2">
          <TrackerWidget tracker={tracker} date={today} />
          <p className="mt-4 text-sm text-muted">Saved as you change it. Press Esc when you&apos;re done.</p>
        </div>
      ) : (
        <Command label="Quick add" filter={filter} loop className="-mx-1">
          <div className="mx-1 flex items-center gap-2 rounded-xl border-2 border-line bg-paper px-3 shadow-hard-xs focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-2 focus-within:ring-offset-paper">
            <Command.Input autoFocus data-autofocus value={q} onValueChange={setQ} placeholder="Try “gym tomorrow 7am” or “call Jo fri”" className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted focus-visible:!outline-none focus-visible:!ring-0" />
            <CornerDownLeft size={16} className="text-muted" aria-hidden />
          </div>
          <Command.List className="mt-2 max-h-[min(60vh,26rem)] overflow-y-auto px-1 pb-1">
            <Command.Empty className="px-3 py-4 text-sm text-muted">Nothing matches. Press Enter on the first line to add it as a plan.</Command.Empty>
            {!strongMatch && addGroup}
            {habits.length > 0 && (
              <Command.Group heading="Habits today" className={group}>
                {habits.map((h) => {
                  const on = isHabitDone(h, s.habitLogs, today);
                  return (
                    <Command.Item key={h.id} value={`habit ${h.name}`} keywords={["check", "habit", "done"]} className={item} onSelect={() => { s.toggleHabit(h.id, today); done(on ? `${h.name} unchecked` : `${h.name}, done!`); }}>
                      <Check size={18} /> {on ? "Uncheck" : "Check off"} {h.name}
                    </Command.Item>
                  );
                })}
              </Command.Group>
            )}
            {trackers.length > 0 && (
              <Command.Group heading="Log a tracker" className={group}>
                {trackers.map((t) => (
                  <Command.Item key={t.id} value={`log ${t.name}`} keywords={["track", "log"]} className={item} onSelect={() => setTracker(t)}>
                    <Gauge size={18} /> Log {t.name}
                  </Command.Item>
                ))}
              </Command.Group>
            )}
            <Command.Group heading="Go to" className={group}>
              {ALL_NAV.map((n) => (
                <Command.Item key={n.href} value={`go ${n.label}`} keywords={["open", "page"]} className={item} onSelect={() => { close(); router.push(n.href); }}>
                  <n.icon size={18} /> {n.label}
                </Command.Item>
              ))}
            </Command.Group>
            {strongMatch && addGroup}
          </Command.List>
        </Command>
      )}
    </>
  );
}
