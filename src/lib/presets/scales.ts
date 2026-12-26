import type { Category, EnergyScale, GoalCategory, MoodScale } from "@/lib/types";

export const DEFAULT_MOOD: MoodScale = {
  levels: [
    { id: "m1", label: "Rough", color: "coral", emoji: "🌧" },
    { id: "m2", label: "Low", color: "sky", emoji: "☁️" },
    { id: "m3", label: "Okay", color: "butter", emoji: "🌤" },
    { id: "m4", label: "Good", color: "sage", emoji: "🌿" },
    { id: "m5", label: "Glowing", color: "bubblegum", emoji: "🌸" },
  ],
};

export const DEFAULT_ENERGY: EnergyScale = { min: 1, max: 5, labels: ["Empty", "Low", "Steady", "Charged", "Buzzing"] };

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "cat-work", name: "Work", color: "sky" },
  { id: "cat-home", name: "Home", color: "butter" },
  { id: "cat-health", name: "Health", color: "sage" },
  { id: "cat-people", name: "People", color: "bubblegum" },
  { id: "cat-errand", name: "Errands", color: "coral" },
  { id: "cat-me", name: "Me time", color: "mint" },
];

export const DEFAULT_GOAL_CATEGORIES: GoalCategory[] = [
  { id: "gc-health", name: "Health", color: "sage" },
  { id: "gc-career", name: "Career", color: "sky" },
  { id: "gc-money", name: "Money", color: "mint" },
  { id: "gc-growth", name: "Growth", color: "butter" },
  { id: "gc-adventure", name: "Adventure", color: "coral" },
  { id: "gc-people", name: "People", color: "bubblegum" },
];

export const FOCUS_AREAS = ["Health", "Mind", "Work", "Money", "Relationships", "Learning", "Creativity"];

export const GOAL_TEMPLATES = [
  { title: "Run a 10k", why: "To feel strong and proud of my body.", color: "sage" as const, steps: ["Run 3× a week", "Finish a 5k", "Run 8k without stopping", "Sign up for a race", "Race day!"] },
  { title: "Read 24 books", why: "Because stories make me a better listener.", color: "butter" as const, steps: ["Make a reading list", "Finish 6 books", "Finish 12 books", "Finish 18 books", "Finish 24 books"] },
  { title: "Build a 3-month safety fund", why: "So surprises feel smaller.", color: "mint" as const, steps: ["Track spending for a month", "Set an auto-transfer", "Reach 1 month saved", "Reach 2 months saved", "Reach 3 months saved"] },
  { title: "Learn to cook 12 new dishes", why: "Feeding people I love is joy.", color: "coral" as const, steps: ["Pick a cuisine a month", "Host one dinner", "Write my own recipe card"] },
  { title: "Ship a side project", why: "To make something that's fully mine.", color: "sky" as const, steps: ["Write a one-page plan", "Build a first version", "Show 5 friends", "Launch publicly"] },
];
