export type CharmId =
  | "pen" | "campfire" | "rainbow" | "mountain" | "palette" | "snail" | "broom" | "clover"
  | "bee" | "coffee" | "moon" | "cake";

export type CharmMetal = "gold" | "silver" | "rose" | "bronze";
/** How hard a charm is to find. Easter eggs are secret until found. */
export type CharmTier = "medium" | "hard" | "egg";

export interface CharmDef {
  id: CharmId;
  name: string;
  /** Cryptic one-liner shown on the front while locked. */
  hint: string;
  /** Plain instructions, shown on the back of the card. */
  how: string;
  metal: CharmMetal;
  tier: CharmTier;
  secret: boolean;
}

export const TIER_LABEL: Record<CharmTier, string> = { medium: "Medium", hard: "Hard", egg: "Easter egg" };

/** Four of each tier, in display order. */
export const CHARMS: CharmDef[] = [
  { id: "pen", name: "Fountain pen", hint: "A story told ten pages long.", how: "Write (or scrapbook) journal pages on 10 different days.", metal: "silver", tier: "medium", secret: false },
  { id: "campfire", name: "Tiny campfire", hint: "Keep a small flame alive for a week.", how: "Keep any habit going for 7 scheduled days in a row.", metal: "bronze", tier: "medium", secret: false },
  { id: "rainbow", name: "Rainbow", hint: "Hit every mark in a single day.", how: "Hit the target on every tracker that's due, all on the same day.", metal: "silver", tier: "medium", secret: false },
  { id: "broom", name: "Little broom", hint: "Sweep the week clean, a month of Sundays.", how: "Finish 4 Weekly Resets in the Planner.", metal: "bronze", tier: "medium", secret: false },
  { id: "clover", name: "Lucky clover", hint: "Luck is a habit that's grown roots.", how: "Keep any habit going for 30 scheduled days in a row.", metal: "gold", tier: "hard", secret: false },
  { id: "mountain", name: "Mountain flag", hint: "Three summits, three flags.", how: "Complete 3 goals in Goals & Vision (every step ticked off).", metal: "gold", tier: "hard", secret: false },
  { id: "snail", name: "Slow & steady snail", hint: "Two hundred and fifty little ticks.", how: "Complete 250 plans in the Planner.", metal: "rose", tier: "hard", secret: false },
  { id: "palette", name: "Paint palette", hint: "A hundred days of colour.", how: "Log your mood on 100 different days.", metal: "rose", tier: "hard", secret: false },
  { id: "bee", name: "Busy bee", hint: "Persistence is rewarded at the seventh knock.", how: "Tap the Lifolio logo seven times within three seconds.", metal: "gold", tier: "egg", secret: true },
  { id: "coffee", name: "Steaming mug", hint: "Ask for what keeps you going.", how: "Type \u201ccoffee\u201d into Quick Add and brew a cup.", metal: "bronze", tier: "egg", secret: true },
  { id: "moon", name: "Sleepy moon", hint: "Some visitors only come when the house is asleep.", how: "Open Today between midnight and 4am.", metal: "silver", tier: "egg", secret: true },
  { id: "cake", name: "Birthday cake", hint: "Come back on the day that's all yours.", how: "Open Today on your birthday (set it in Settings \u2192 You).", metal: "rose", tier: "egg", secret: true },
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
