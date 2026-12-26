import type { ISODate, JournalEntry, VisionItem } from "@/lib/types";
import { addDaysISO } from "@/lib/date";

const doc = (paras: string[]) => ({
  type: "doc",
  content: paras.map((t) => ({ type: "paragraph", content: [{ type: "text", text: t }] })),
});

const ENTRIES: [number, string[]][] = [
  [-1, ["Quiet Sunday. Long run in the cold, then soup and a book by the window.", "Three good things: the sky at 4pm, a text from an old friend, finishing chapter nine."]],
  [-3, ["Work felt heavy today but I kept the focus block anyway. Small proud moment.", "Note to self: lunch away from the desk actually helps."]],
  [-6, ["Tried the new pottery class. My bowl is lopsided and I love it."]],
  [-10, ["Felt low in the morning. Walked it off. Called Mum in the evening and laughed a lot."]],
  [-15, ["Planned out the 10k training. Eight weeks, three runs a week. It's on the calendar now, so it's real."]],
];

export function demoJournal(today: ISODate): Record<ISODate, JournalEntry> {
  const out: Record<ISODate, JournalEntry> = {};
  for (const [offset, paras] of ENTRIES) {
    const date = addDaysISO(today, offset);
    const at = `${date}T21:00:00.000Z`;
    out[date] = {
      date,
      content: doc(paras),
      text: paras.join("\n"),
      scrapbook:
        offset === -1
          ? [
              { id: "demo-sb1", kind: "tape", ref: "stripes", x: 62, y: 18, rotation: -8, scale: 1, z: 1 },
              { id: "demo-sb2", kind: "sticker", ref: "sun", x: 80, y: 160, rotation: 10, scale: 1, z: 2 },
            ]
          : [],
      createdAt: at,
      updatedAt: at,
    };
  }
  return out;
}

export function demoVision(): VisionItem[] {
  return [
    { id: "demo-v1", kind: "word", text: "slow mornings", color: "butter", x: 8, y: 10, rotation: -4, scale: 1, z: 1 },
    { id: "demo-v2", kind: "word", text: "strong legs", color: "sage", x: 52, y: 18, rotation: 3, scale: 1.1, z: 2 },
    { id: "demo-v3", kind: "word", text: "say yes to trips", color: "sky", x: 20, y: 55, rotation: 2, scale: 1, z: 3 },
    { id: "demo-v4", kind: "word", text: "make things", color: "bubblegum", x: 60, y: 62, rotation: -3, scale: 1.2, z: 4 },
    { id: "demo-v5", kind: "tape", ref: "gingham", x: 44, y: 6, rotation: 12, scale: 1, z: 5 },
  ];
}
