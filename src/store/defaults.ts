import type {
  Breakpoint, Category, DayLog, EasterEggState, EnergyScale, Goal, GoalCategory, Habit, HabitLogs,
  ISODate, JournalEntry, LayoutItem, MoodScale, Profile, Quote, Settings, SpecialDate, Task, Tracker,
  TrackerEntries, TrashEntry, VisionItem, WeeklyReset,
} from "@/lib/types";
import { DEFAULT_CATEGORIES, DEFAULT_ENERGY, DEFAULT_GOAL_CATEGORIES, DEFAULT_MOOD } from "@/lib/presets/scales";
import { INTENTION_PROMPTS, JOURNAL_PROMPTS } from "@/lib/presets/prompts";
import type { CharmId } from "@/lib/presets/charms";

export const DEFAULT_LAYOUT: Record<Breakpoint, LayoutItem[]> = {
  desktop: [
    { id: "date", size: "l", hidden: false },
    { id: "progress", size: "s", hidden: false },
    { id: "timeline", size: "l", hidden: false },
    { id: "intention", size: "s", hidden: false },
    { id: "schedule", size: "s", hidden: false },
    { id: "todos", size: "s", hidden: false },
    { id: "habits", size: "s", hidden: false },
    { id: "trackers", size: "m", hidden: false },
    { id: "mood", size: "m", hidden: false },
    { id: "heatmap", size: "s", hidden: false },
    { id: "coming", size: "s", hidden: false },
    { id: "note", size: "s", hidden: false },
  ],
  mobile: [
    { id: "date", size: "l", hidden: false },
    { id: "progress", size: "l", hidden: false },
    { id: "schedule", size: "l", hidden: false },
    { id: "todos", size: "l", hidden: false },
    { id: "habits", size: "l", hidden: false },
    { id: "trackers", size: "l", hidden: false },
    { id: "mood", size: "l", hidden: false },
    { id: "intention", size: "l", hidden: false },
    { id: "timeline", size: "l", hidden: false },
    { id: "heatmap", size: "m", hidden: false },
    { id: "coming", size: "m", hidden: false },
    { id: "note", size: "l", hidden: false },
  ],
};

export const DEFAULT_SETTINGS: Settings = {
  theme: "light",
  palette: "pastel-pop",
  fontSize: "m",
  animationLevel: "full",
  weekStartsOn: 1,
  timeFormat: "12h",
  timelineStart: 6,
  timelineEnd: 22,
  focusYear: 2027,
  easterEggs: true,
  journalPaper: "lined",
  heroChips: ["tasks", "habits", "trackers", "mood", "streak", "goals", "dayOfYear"],
  statChips: ["tasks", "habits", "trackers"],
  quoteSources: ["classic", "mine"],
  quoteRotationSec: 12,
  holidayRegion: "none",
  calendarStyle: "indian",
  visionSurface: "cork",
  layout: DEFAULT_LAYOUT,
};

export const DEFAULT_PROFILE: Profile = {
  name: "",
  avatar: { kind: "preset", id: "sprout" },
  focusAreas: [],
  onboarded: false,
};

export interface DataState {
  profile: Profile;
  settings: Settings;
  tasks: Task[];
  categories: Category[];
  weeklyResets: Record<ISODate, WeeklyReset>;
  specialDates: SpecialDate[];
  habits: Habit[];
  habitLogs: HabitLogs;
  trackers: Tracker[];
  trackerEntries: TrackerEntries;
  dayLogs: Record<ISODate, DayLog>;
  moodScale: MoodScale;
  energyScale: EnergyScale;
  journal: Record<ISODate, JournalEntry>;
  goals: Goal[];
  goalCategories: GoalCategory[];
  vision: VisionItem[];
  quotes: Quote[];
  favoriteQuotes: string[];
  intentionPrompts: string[];
  journalPrompts: string[];
  charms: Partial<Record<CharmId, string>>;
  eggs: EasterEggState;
  /** Recycle bin: deleted items, newest first, kept for 30 days. */
  trash: TrashEntry[];
  /** Bumped on every mutation; a future sync backend can diff on this. */
  updatedAt: string;
}

export function initialData(): DataState {
  return {
    profile: { ...DEFAULT_PROFILE },
    settings: structuredClone(DEFAULT_SETTINGS),
    tasks: [],
    categories: structuredClone(DEFAULT_CATEGORIES),
    weeklyResets: {},
    specialDates: [],
    habits: [],
    habitLogs: {},
    trackers: [],
    trackerEntries: {},
    dayLogs: {},
    moodScale: structuredClone(DEFAULT_MOOD),
    energyScale: structuredClone(DEFAULT_ENERGY),
    journal: {},
    goals: [],
    goalCategories: structuredClone(DEFAULT_GOAL_CATEGORIES),
    vision: [],
    quotes: [],
    favoriteQuotes: [],
    intentionPrompts: [...INTENTION_PROMPTS],
    journalPrompts: [...JOURNAL_PROMPTS],
    charms: {},
    eggs: { completionCelebrated: [], streakFlameSeen: {} },
    trash: [],
    updatedAt: new Date(0).toISOString(),
  };
}
