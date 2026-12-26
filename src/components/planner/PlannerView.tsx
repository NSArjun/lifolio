"use client";
import { addMonths, format } from "date-fns";
import { ChevronLeft, ChevronRight, Printer, Sparkles } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { ISODate, Task } from "@/lib/types";
import { useStore } from "@/store";
import { useToday } from "@/lib/hooks/useNow";
import { addDaysISO, fromISO, isISO, toISO, weekOf, WEEKDAY_LONG } from "@/lib/date";
import { PageHeader } from "@/components/shell/PageHeader";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Controls";
import { TaskEditor } from "@/components/tasks/TaskEditor";
import { WeekView } from "./WeekView";
import { MonthView } from "./MonthView";
import { DayView } from "./DayView";
import { WeeklyReset } from "./WeeklyReset";

type View = "day" | "week" | "month";
const VIEWS: View[] = ["day", "week", "month"];

export function PlannerView() {
  const params = useSearchParams();
  const router = useRouter();
  const today = useToday();
  const weekStart = useStore((s) => s.settings.weekStartsOn);
  const initialView = params.get("view") as View | null;
  const initialDate = params.get("date");
  const [view, setView] = useState<View>(initialView && VIEWS.includes(initialView) ? initialView : "week");
  const [anchor, setAnchor] = useState<ISODate>(initialDate && isISO(initialDate) ? initialDate : today);
  const [editing, setEditing] = useState<Task | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const go = (v: View, d: ISODate) => {
    setView(v);
    setAnchor(d);
    router.replace(`/planner?view=${v}&date=${d}`, { scroll: false });
  };
  const step = (dir: 1 | -1) => {
    const d = view === "day" ? addDaysISO(anchor, dir) : view === "week" ? addDaysISO(anchor, 7 * dir) : toISO(addMonths(fromISO(anchor), dir));
    go(view, d);
  };
  const week = weekOf(anchor, weekStart);
  const range =
    view === "day" ? format(fromISO(anchor), "EEEE, MMMM d")
      : view === "month" ? format(fromISO(anchor), "MMMM yyyy")
        : `${format(fromISO(week[0]), "MMM d")} – ${format(fromISO(week[6]), "MMM d, yyyy")}`;
  const openDay = (d: ISODate) => go("day", d);

  return (
    <div>
      <PageHeader title="Planner" subtitle="Plan by day, week or month. Everything stays in sync.">
        <Button variant="butter" size="sm" icon={<Sparkles size={16} />} onClick={() => setResetOpen(true)}>{WEEKDAY_LONG[weekStart]} reset</Button>
        <Button variant="paper" size="sm" icon={<Printer size={16} />} onClick={() => window.print()}>Print / PDF</Button>
      </PageHeader>
      <div className="no-print mb-5 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5">
          <Button variant="paper" size="sm" aria-label="Previous" onClick={() => step(-1)}><ChevronLeft size={18} /></Button>
          <Button variant="paper" size="sm" aria-label="Next" onClick={() => step(1)}><ChevronRight size={18} /></Button>
          <Button variant="ghost" size="sm" onClick={() => go(view, today)}>Today</Button>
        </div>
        <h2 className="font-display text-2xl font-extrabold" aria-live="polite">{range}</h2>
        <div className="ml-auto">
          <Segmented label="Planner view" value={view} onChange={(v) => go(v, anchor)}
            options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />
        </div>
      </div>
      <h2 className="mb-4 hidden font-display text-2xl font-extrabold print:block">{range}</h2>
      {view === "week" && <WeekView anchor={anchor} today={today} onOpen={setEditing} onOpenDay={openDay} />}
      {view === "month" && <MonthView anchor={anchor} today={today} onOpen={setEditing} onOpenDay={openDay} />}
      {view === "day" && <DayView date={anchor} onOpen={setEditing} />}
      <TaskEditor task={editing} onClose={() => setEditing(null)} />
      <WeeklyReset open={resetOpen} onClose={() => setResetOpen(false)} today={today} />
    </div>
  );
}
