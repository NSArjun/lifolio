export type CharmId =
  | "pen" | "campfire" | "rainbow" | "mountain" | "palette" | "snail" | "broom"
  | "bee" | "coffee" | "moon" | "cake";

export interface CharmDef { id: CharmId; name: string; hint: string; secret: boolean }

export const CHARMS: CharmDef[] = [
  { id: "pen", name: "Fountain pen", hint: "Every story starts with a single page.", secret: false },
  { id: "campfire", name: "Tiny campfire", hint: "Keep a small flame alive for a week.", secret: false },
  { id: "rainbow", name: "Rainbow", hint: "Hit every mark in a single day.", secret: false },
  { id: "mountain", name: "Mountain flag", hint: "Plant a flag on a summit you chose.", secret: false },
  { id: "palette", name: "Paint palette", hint: "A month of colour, one pixel at a time.", secret: false },
  { id: "snail", name: "Slow & steady snail", hint: "A hundred little ticks.", secret: false },
  { id: "broom", name: "Little broom", hint: "Sweep the week clean, start to finish.", secret: false },
  { id: "bee", name: "Busy bee", hint: "Persistence is rewarded at the seventh knock.", secret: true },
  { id: "coffee", name: "Steaming mug", hint: "Ask for what keeps you going.", secret: true },
  { id: "moon", name: "Sleepy moon", hint: "Some visitors only come when the house is asleep.", secret: true },
  { id: "cake", name: "Birthday cake", hint: "Come back on the day that's all yours.", secret: true },
];

export const STICKERS = [
  { id: "star", name: "Star" }, { id: "heart", name: "Heart" }, { id: "sun", name: "Sun" },
  { id: "cloud", name: "Cloud" }, { id: "leaf", name: "Leaf" }, { id: "flower", name: "Flower" },
  { id: "check", name: "Check" }, { id: "bolt", name: "Bolt" }, { id: "arrow", name: "Arrow" },
  { id: "wow", name: "Wow!" }, { id: "yay", name: "Yay" }, { id: "smile", name: "Smile" },
] as const;
export type StickerId = (typeof STICKERS)[number]["id"];

export const TAPES = [
  { id: "stripes", name: "Stripes", color: "bubblegum" },
  { id: "dots", name: "Dots", color: "sky" },
  { id: "gingham", name: "Gingham", color: "coral" },
  { id: "leaves", name: "Tiny leaves", color: "sage" },
  { id: "checker", name: "Checker", color: "butter" },
  { id: "grid", name: "Grid", color: "mint" },
  { id: "waves", name: "Waves", color: "sky" },
  { id: "hearts", name: "Hearts", color: "bubblegum" },
  { id: "plain", name: "Kraft", color: "butter" },
] as const;
export type TapeId = (typeof TAPES)[number]["id"];

export const AVATARS = ["sprout", "sun", "moon", "cloud", "cat", "mountain"] as const;
export type AvatarId = (typeof AVATARS)[number];
