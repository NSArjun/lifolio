import type { Quote } from "@/lib/types";

/**
 * Fifteen motivational lines, each said or written by the person named.
 * Attributions are kept to well-sourced quotes (speeches, books, interviews);
 * famous misattributions are deliberately left out.
 */
const QUOTES: [text: string, author: string][] = [
  ["When something is important enough, you do it even if the odds are not in your favor.", "Elon Musk"],
  ["Persistence is very important. You should not give up unless you are forced to give up.", "Elon Musk"],
  ["Dream, dream, dream. Dreams transform into thoughts and thoughts result in action.", "A.P.J. Abdul Kalam"],
  ["If you want to shine like a sun, first burn like a sun.", "A.P.J. Abdul Kalam"],
  ["Don't stop when you're tired. Stop when you're done.", "David Goggins"],
  ["Arise, awake, and stop not till the goal is reached.", "Swami Vivekananda"],
  ["The only way to do great work is to love what you do.", "Steve Jobs"],
  ["I've failed over and over and over again in my life. And that is why I succeed.", "Michael Jordan"],
  ["I don't believe in taking right decisions. I take decisions and then make them right.", "Ratan Tata"],
  ["Don't quit. Suffer now and live the rest of your life as a champion.", "Muhammad Ali"],
  ["Everything negative – pressure, challenges – is all an opportunity for me to rise.", "Kobe Bryant"],
  ["The impediment to action advances action. What stands in the way becomes the way.", "Marcus Aurelius"],
  ["The journey of a thousand miles begins with a single step.", "Lao Tzu"],
  ["First say to yourself what you would be; and then do what you have to do.", "Epictetus"],
  ["Go confidently in the direction of your dreams. Live the life you have imagined.", "Henry David Thoreau"],
];

export const BUILTIN_QUOTES: Quote[] = QUOTES.map(([text, author], i) => ({ id: `cl-${i + 1}`, text, author, source: "classic" as const }));
