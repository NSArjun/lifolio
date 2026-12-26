import type { ComponentType } from "react";
import type { CardId, ISODate } from "@/lib/types";
import { DateCard } from "./DateCard";
import { ProgressCard } from "./ProgressCard";
import { TimelineCard } from "./TimelineCard";
import { HeatmapCard } from "./HeatmapCard";
import { IntentionCard } from "./IntentionCard";
import { ComingUpCard, ScheduleCard, TodosCard } from "./ListCards";
import { HabitsTodayCard } from "./HabitsTodayCard";
import { TrackersCard } from "./TrackersCard";
import { MoodCard } from "./MoodCard";
import { NoteCard } from "./NoteCard";

export interface CardProps { date: ISODate; today: ISODate }

export const CARDS: Record<CardId, { name: string; Cmp: ComponentType<CardProps> }> = {
  date: { name: "Date", Cmp: DateCard },
  progress: { name: "Today so far", Cmp: ProgressCard },
  timeline: { name: "Your day timeline", Cmp: TimelineCard },
  heatmap: { name: "Month heatmap", Cmp: HeatmapCard },
  intention: { name: "Intention", Cmp: IntentionCard },
  schedule: { name: "Schedule", Cmp: ScheduleCard },
  todos: { name: "To-dos", Cmp: TodosCard },
  habits: { name: "Habits today", Cmp: HabitsTodayCard },
  trackers: { name: "Trackers", Cmp: TrackersCard },
  mood: { name: "Mood & energy", Cmp: MoodCard },
  coming: { name: "Coming up", Cmp: ComingUpCard },
  note: { name: "Day note", Cmp: NoteCard },
};

/** Grid spans: mobile is 2 columns, desktop 12. */
export const SPAN = {
  s: "col-span-1 md:col-span-6 xl:col-span-4",
  m: "col-span-2 md:col-span-6",
  l: "col-span-2 md:col-span-12 xl:col-span-8",
} as const;
