"use client";
import clsx from "clsx";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import Placeholder from "@tiptap/extension-placeholder";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import { Bold, Highlighter, Italic, List, ListChecks, ListOrdered } from "lucide-react";
import { useEffect, useRef } from "react";
import { COLOR_KEYS, type ISODate } from "@/lib/types";
import { useStore } from "@/store";
import { BG, cssColor } from "@/lib/theme/colors";

const HIGHLIGHTS = COLOR_KEYS.filter((c) => c !== "sky");

function Toolbar({ editor }: { editor: Editor }) {
  const btn = (active: boolean) => clsx("grid h-8 w-8 place-items-center rounded-lg border-2", active ? "border-line bg-ink text-cream" : "border-transparent hover:border-line");
  const marks = [
    { label: "Bold", icon: <Bold size={16} />, on: editor.isActive("bold"), run: () => editor.chain().focus().toggleBold().run() },
    { label: "Italic", icon: <Italic size={16} />, on: editor.isActive("italic"), run: () => editor.chain().focus().toggleItalic().run() },
    { label: "Bullet list", icon: <List size={16} />, on: editor.isActive("bulletList"), run: () => editor.chain().focus().toggleBulletList().run() },
    { label: "Numbered list", icon: <ListOrdered size={16} />, on: editor.isActive("orderedList"), run: () => editor.chain().focus().toggleOrderedList().run() },
    { label: "Checklist", icon: <ListChecks size={16} />, on: editor.isActive("taskList"), run: () => editor.chain().focus().toggleTaskList().run() },
  ];
  return (
    <div className="no-print flex flex-wrap items-center gap-1" role="toolbar" aria-label="Formatting">
      {marks.map((m) => (
        <button key={m.label} type="button" aria-label={m.label} aria-pressed={m.on} onMouseDown={(e) => e.preventDefault()} onClick={m.run} className={btn(m.on)}>{m.icon}</button>
      ))}
      <span className="mx-1 h-5 w-0.5 bg-line/20" aria-hidden />
      <Highlighter size={16} className="text-muted" aria-hidden />
      {HIGHLIGHTS.map((c) => {
        const color = cssColor(c);
        const on = editor.isActive("highlight", { color });
        return (
          <button key={c} type="button" aria-label={`Highlight ${c}`} aria-pressed={on} onMouseDown={(e) => e.preventDefault()}
            onClick={() => (on ? editor.chain().focus().unsetHighlight().run() : editor.chain().focus().setHighlight({ color }).run())}
            className={clsx("h-6 w-6 rounded-full border-2 border-line", BG[c], on && "ring-2 ring-line ring-offset-1 ring-offset-paper")} />
        );
      })}
    </div>
  );
}

/** Rich text for one day's entry. Saves (debounced) as Tiptap JSON plus plain text. */
export function JournalEditor({ date, placeholder }: { date: ISODate; placeholder: string }) {
  const saveJournal = useStore((s) => s.saveJournal);
  const initial = useStore.getState().journal[date]?.content;
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2] }, codeBlock: false, code: false, horizontalRule: false }),
      Highlight.configure({ multicolor: true }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder }),
    ],
    content: (initial as object) ?? "",
    editorProps: { attributes: { class: "journal-prose min-h-[22rem] pb-8", "aria-label": "Journal entry", role: "textbox", "aria-multiline": "true" } },
    onUpdate: ({ editor: e }) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => saveJournal(date, { content: e.getJSON(), text: e.getText({ blockSeparator: "\n" }) }), 400);
    },
  }, [date]);

  // Flush a pending save when switching days or leaving.
  useEffect(() => () => {
    if (!timer.current || !editor || editor.isDestroyed) return;
    clearTimeout(timer.current);
    saveJournal(date, { content: editor.getJSON(), text: editor.getText({ blockSeparator: "\n" }) });
  }, [editor, date, saveJournal]);

  if (!editor) return <div className="min-h-[22rem]" />;
  return (
    <div>
      <div className="sticky top-2 z-20 mb-3 inline-flex rounded-xl border-2 border-line bg-paper/95 p-1 shadow-hard-xs">
        <Toolbar editor={editor} />
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
