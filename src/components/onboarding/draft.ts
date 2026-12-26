import type { AnimationLevel, Avatar, ColorKey, PaletteId, Weekday } from "@/lib/types";
import type { HabitPreset } from "@/lib/presets/habits";
import type { TrackerPreset } from "@/lib/presets/trackers";

export interface OnboardingDraft {
  name: string;
  avatar: Avatar;
  weekStartsOn: Weekday;
  focusAreas: string[];
  habits: HabitPreset[];
  trackers: TrackerPreset[];
  goals: { title: string; why: string; color: ColorKey; steps: string[] }[];
  palette: PaletteId;
  animationLevel: AnimationLevel;
}

export interface StepProps {
  draft: OnboardingDraft;
  update: (patch: Partial<OnboardingDraft>) => void;
}
