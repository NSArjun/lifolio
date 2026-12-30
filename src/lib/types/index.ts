/** ISO calendar date, always `yyyy-MM-dd`. All day-scoped data is keyed by this. */
export type ISODate = string;
export type ID = string;

export const COLOR_KEYS = ["butter", "bubblegum", "sky", "sage", "coral", "mint"] as const;
export type ColorKey = (typeof COLOR_KEYS)[number];
export type CalendarStyle = "indian" | "standard";

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export const ALL_DAYS: Weekday[] = [0, 1, 2, 3, 4, 5, 6];

/** An icon is either a lucide icon name (e.g. "Droplet") or an emoji. */
export type IconRef = string;

// ---------- Profile & settings ----------
export type Avatar = { kind: "preset"; id: string } | { kind: "upload"; imageKey: string };

export interface Profile {
  name: string;
  avatar: Avatar;
  /** `MM-dd`, the year is irrelevant for birthdays. */
  birthday?: string;
  focusAreas: string[];
  onboarded: boolean;
}

export type ThemeMode = "light" | "dark" | "system";
export type PaletteId = "pastel-pop" | "matcha" | "sorbet" | "ink-paper";
export type AnimationLevel = "full" | "subtle" | "off";
export type FontSize = "s" | "m" | "l";

export const HERO_CHIP_IDS = ["tasks", "habits", "trackers", "mood", "streak", "goals", "dayOfYear"] as const;
export type HeroChipId = (typeof HERO_CHIP_IDS)[number];

export const STAT_CHIP_IDS = ["tasks", "habits", "trackers", "mood", "streak", "focus"] as const;
export type StatChipId = (typeof STAT_CHIP_IDS)[number];

export type QuoteSource = "lifolio" | "classic" | "mine" | "favorites";

export type CardId =
  | "date" | "progress" | "timeline" | "heatmap" | "intention" | "schedule"
  | "todos" | "habits" | "trackers" | "mood" | "coming" | "note";
export type CardSize = "s" | "m" | "l";
export interface LayoutItem { id: CardId; size: CardSize; hidden: boolean }
export type Breakpoint = "desktop" | "mobile";

export interface Settings {
  theme: ThemeMode;
  palette: PaletteId;
  /** Optional hex that overrides the palette accent (FAB, active states). */
  customAccent?: string;
  fontSize: FontSize;
  animationLevel: AnimationLevel;
  weekStartsOn: Weekday;
  timeFormat: "12h" | "24h";
  timelineStart: number; // hour 0-23
  timelineEnd: number; // hour 1-24
  focusYear: number;
  easterEggs: boolean;
  heroChips: HeroChipId[];
  statChips: StatChipId[];
  quoteSources: QuoteSource[];
  quoteRotationSec: number;
  holidayRegion: string; // id from presets/holidays or "none"
  /** "indian" marks weekends and uses India's gazetted holidays and major festivals; "standard" uses `holidayRegion`. */
  calendarStyle: CalendarStyle;
  visionSurface: VisionSurface;
  journalPaper: "lined" | "dotted" | "plain";
  layout: Record<Breakpoint, LayoutItem[]>;
}

// ---------- Planner ----------
export type Recurrence =
  | { type: "none" }
  | { type: "daily" }
  | { type: "weekly" }
  | { type: "days"; days: Weekday[] }
  | { type: "interval"; every: number };

export interface Category { id: ID; name: string; color: ColorKey }

export interface Task {
  id: ID;
  title: string;
  /** null = Inbox (undated). For recurring tasks this is the start date. */
  date: ISODate | null;
  time?: string; // HH:mm — a task with a time is shown as a schedule event
  duration?: number; // minutes
  categoryId?: ID;
  notes?: string;
  /** One-off completion. Recurring tasks use `doneDates`. */
  done: boolean;
  doneAt?: string;
  doneDates?: ISODate[];
  recurrence: Recurrence;
  goalStepId?: ID;
  order: number;
  createdAt: string;
}

// ---------- Habits ----------
export type HabitTarget = { type: "check" } | { type: "count"; count: number; unit: string };

export interface Habit {
  id: ID;
  name: string;
  icon: IconRef;
  color: ColorKey;
  days: Weekday[];
  target: HabitTarget;
  reminderTime?: string;
  archived: boolean;
  order: number;
  createdAt: ISODate;
}
/** habitId → date → count (1 for a checked yes/no habit). */
export type HabitLogs = Record<ID, Record<ISODate, number>>;

// ---------- Trackers ----------
export type TrackerType = "boolean" | "count" | "number" | "scale" | "duration" | "time" | "tags" | "text";
export type TrackerWidget = "icons" | "slider" | "stepper" | "ring" | "input";
export type TrackerValue = number | boolean | string | string[];

export interface Tracker {
  id: ID;
  name: string;
  icon: IconRef;
  color: ColorKey;
  type: TrackerType;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  scaleLabels?: string[];
  tagOptions?: string[];
  target?: number;
  direction: "higher" | "lower";
  days: Weekday[];
  widget: TrackerWidget;
  pinned: boolean;
  heroChip: boolean;
  archived: boolean;
  order: number;
}
/** trackerId → date → value */
export type TrackerEntries = Record<ID, Record<ISODate, TrackerValue>>;

// ---------- Mood / energy / day ----------
export interface MoodLevel { id: ID; label: string; color: ColorKey; emoji: string }
export interface MoodScale { levels: MoodLevel[] } // ordered lowest → highest
export interface EnergyScale { min: number; max: number; labels: string[] }

export interface DayLog {
  mood?: number; // index into MoodScale.levels
  energy?: number;
  intention?: string;
  intentionPrompt?: number;
  note?: string;
}

// ---------- Journal & scrapbook ----------
export type ScrapbookKind = "tape" | "sticker" | "charm" | "polaroid" | "doodle";
export interface ScrapbookItem {
  id: ID;
  kind: ScrapbookKind;
  x: number; // % of page width
  y: number; // px from page top
  rotation: number;
  scale: number;
  z: number;
  /** tape pattern id, sticker id, charm id */
  ref?: string;
  imageKey?: string;
  caption?: string;
  /** doodle stroke points [x, y, pressure][] relative to item origin */
  points?: number[][];
  width?: number;
}

export interface JournalEntry {
  date: ISODate;
  content: unknown; // Tiptap JSON
  text: string; // plain text, for search / preview / markdown export
  scrapbook: ScrapbookItem[];
  createdAt: string;
  updatedAt: string;
}

// ---------- Goals & vision ----------
export interface GoalStep { id: ID; text: string; done: boolean; month?: number /* 0-11 */; doneAt?: string }
export interface GoalCategory { id: ID; name: string; color: ColorKey }
export interface Goal {
  id: ID;
  title: string;
  why: string;
  color: ColorKey;
  categoryId?: ID;
  steps: GoalStep[];
  order: number;
  createdAt: string;
  completedAt?: string;
}

export type VisionKind = "photo" | "word" | "tape" | "charm" | "sticker" | "note" | "decor";
export type VisionSurface = "cork" | "kraft" | "linen" | "grid" | "chalk" | "dotted";
export type WordStyle = "sticker" | "script" | "label" | "torn" | "stamp";
export interface VisionItem {
  id: ID;
  kind: VisionKind;
  x: number; // % of board width
  y: number; // % of board height
  rotation: number;
  scale: number;
  z: number;
  imageKey?: string;
  text?: string;
  color?: ColorKey;
  /** tape / charm / sticker / decor id */
  ref?: string;
  /** Word style (words only). */
  variant?: WordStyle;
}

// ---------- Content ----------
export interface Quote { id: ID; text: string; author?: string; source: "lifolio" | "classic" | "mine" }

export type SpecialKind = "holiday" | "birthday" | "anniversary" | "custom";
export interface SpecialDate {
  id: ID;
  /** `MM-dd` when recurring yearly, otherwise a full ISODate. */
  date: string;
  label: string;
  kind: SpecialKind;
  recurring: boolean;
  color: ColorKey;
}

// ---------- Recycle bin ----------
/** Which collection a deleted thing came from. */
export type TrashKind =
  | "tasks" | "goals" | "quotes" | "vision" | "categories" | "goalCategories" | "specialDates"
  | "habit" | "tracker" | "journal" | "step";

/** A deleted item, kept for 30 days so it can be put back exactly where it was. */
export interface TrashEntry {
  id: ID;
  kind: TrashKind;
  /** Shown in the recycle bin. */
  label: string;
  deletedAt: string;
  /** Position in its list when it was deleted. */
  index: number;
  item: unknown;
  /** Habit logs, tracker entries, or { goalId } for a goal step. */
  extra?: unknown;
}

// ---------- Weekly reset, charms, eggs ----------
export interface WeeklyReset {
  weekStart: ISODate;
  top3: string[];
  reflection: string;
  completedAt: string;
}

export interface EasterEggState {
  coffeeDate?: ISODate;
  newYearCelebrated?: boolean;
  completionCelebrated: ISODate[];
  streakFlameSeen: Record<ID, ISODate>;
}
