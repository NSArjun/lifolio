import type { DayLog, ISODate, JournalEntry, MoodScale } from "@/lib/types";
import { format } from "date-fns";
import { fromISO } from "@/lib/date";

interface PMNode { type: string; text?: string; marks?: { type: string }[]; attrs?: Record<string, unknown>; content?: PMNode[] }

function inline(nodes: PMNode[] = []): string {
  return nodes
    .map((n) => {
      if (n.type === "hardBreak") return "  \n";
      let t = n.text ?? "";
      for (const m of n.marks ?? []) {
        if (m.type === "bold") t = `**${t}**`;
        else if (m.type === "italic") t = `*${t}*`;
        else if (m.type === "highlight") t = `==${t}==`;
        else if (m.type === "strike") t = `~~${t}~~`;
      }
      return t;
    })
    .join("");
}

function block(n: PMNode, depth = 0): string {
  const pad = "  ".repeat(depth);
  switch (n.type) {
    case "paragraph": return inline(n.content);
    case "heading": return `${"#".repeat(Number(n.attrs?.level ?? 2) + 1)} ${inline(n.content)}`;
    case "blockquote": return (n.content ?? []).map((c) => `> ${block(c)}`).join("\n");
    case "bulletList": return (n.content ?? []).map((li) => `${pad}- ${listItem(li, depth)}`).join("\n");
    case "orderedList": return (n.content ?? []).map((li, i) => `${pad}${i + 1}. ${listItem(li, depth)}`).join("\n");
    case "taskList": return (n.content ?? []).map((li) => `${pad}- [${li.attrs?.checked ? "x" : " "}] ${listItem(li, depth)}`).join("\n");
    case "horizontalRule": return "---";
    default: return inline(n.content);
  }
}

function listItem(li: PMNode, depth: number): string {
  const [first, ...rest] = li.content ?? [];
  return [first ? block(first) : "", ...rest.map((c) => block(c, depth + 1))].join("\n");
}

/** Tiptap/ProseMirror JSON → Markdown (falls back to the plain text). */
export function docToMarkdown(doc: unknown, fallback = ""): string {
  const d = doc as PMNode | null;
  if (!d?.content) return fallback;
  return d.content.map((n) => block(n)).join("\n\n");
}

export function journalToMarkdown(journal: Record<ISODate, JournalEntry>, dayLogs: Record<ISODate, DayLog>, mood: MoodScale): string {
  const days = Object.keys(journal).sort();
  const parts = ["# My Lifolio journal", ""];
  for (const d of days) {
    const e = journal[d];
    if (!e.text.trim()) continue;
    const m = dayLogs[d]?.mood;
    const level = m !== undefined ? mood.levels[m] : undefined;
    parts.push(`## ${format(fromISO(d), "EEEE, MMMM d, yyyy")}`);
    if (level) parts.push(`*Mood: ${level.emoji} ${level.label}${dayLogs[d]?.energy !== undefined ? ` · Energy ${dayLogs[d].energy}` : ""}*`);
    parts.push("", docToMarkdown(e.content, e.text), "");
  }
  return parts.join("\n");
}

/** Save a text file: a browser download on the web, the share sheet in the Android app. */
export async function download(filename: string, content: string, type = "application/json") {
  const { Capacitor } = await import("@capacitor/core");
  if (Capacitor.isNativePlatform()) {
    const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import("@capacitor/filesystem"), import("@capacitor/share")]);
    const { uri } = await Filesystem.writeFile({ path: filename, data: content, directory: Directory.Cache, encoding: Encoding.UTF8 });
    // Closing the share sheet without picking a target rejects; that's not an error.
    await Share.share({ title: filename, files: [uri] }).catch(() => {});
    return;
  }
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
