"use client";
import { Bug, Lightbulb, MessageCircleHeart, Send } from "lucide-react";
import { useState } from "react";
import { useUI } from "@/store/ui";
import { Button } from "@/components/ui/Button";
import { Field, Segmented } from "@/components/ui/Controls";
import { FEEDBACK_TO, mailtoFor, sendFeedback, type FeedbackDraft, type FeedbackKind } from "@/lib/feedback";
import { Section } from "./Section";

const KINDS: { value: FeedbackKind; label: React.ReactNode }[] = [
  { value: "feedback", label: <span className="inline-flex items-center gap-1.5"><MessageCircleHeart size={14} />Feedback</span> },
  { value: "bug", label: <span className="inline-flex items-center gap-1.5"><Bug size={14} />Bug</span> },
  { value: "idea", label: <span className="inline-flex items-center gap-1.5"><Lightbulb size={14} />Idea</span> },
];
const PLACEHOLDER: Record<FeedbackKind, string> = {
  feedback: "What's working for you, and what isn't?",
  bug: "What happened, and what did you expect? Steps to repeat it help a lot.",
  idea: "What would make Lifolio better for you?",
};

const context = async () => {
  const { Capacitor } = await import("@capacitor/core");
  return `${Capacitor.isNativePlatform() ? "Android app" : "web"} · ${process.env.NEXT_PUBLIC_APP_VERSION ?? "dev"}`;
};

/** A small box at the bottom of Settings for feedback, bug reports and ideas. */
export function FeedbackSettings() {
  const toast = useUI((s) => s.toast);
  const [kind, setKind] = useState<FeedbackKind>("feedback");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const ok = message.trim().length >= 3 && (!email || /^\S+@\S+\.\S+$/.test(email));

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ok || busy) return;
    setBusy(true);
    const draft: FeedbackDraft = { kind, message, email: email.trim() || undefined, context: await context() };
    try {
      const how = await sendFeedback(draft);
      if (how === "mailto") {
        window.location.href = mailtoFor(draft);
        toast({ message: "Opening your mail app. Hit send there." });
      } else {
        toast({ message: "Thank you! Your note is on its way." });
      }
      setMessage("");
    } catch {
      window.location.href = mailtoFor(draft);
      toast({ message: "Couldn't send directly, so your mail app is opening instead." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section id="feedback" title="Feedback & bugs" description="Found a bug, have an idea, or just want to say something? It goes straight to the person who builds Lifolio." deco={{ variant: "starburst", color: "sky" }}>
      <form onSubmit={send} className="space-y-4">
        <Segmented label="What kind of note" value={kind} options={KINDS} onChange={setKind} size="sm" />
        <Field label="Message">
          <textarea className="input min-h-[7rem]" value={message} onChange={(e) => setMessage(e.target.value)} placeholder={PLACEHOLDER[kind]} maxLength={4000} required />
        </Field>
        <Field label="Your email (optional)" hint="Only if you'd like a reply.">
          <input className="input" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </Field>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" variant="butter" icon={<Send size={15} />} disabled={!ok || busy}>{busy ? "Sending…" : "Send"}</Button>
          <span className="text-xs text-muted">Sent to {FEEDBACK_TO}</span>
        </div>
      </form>
    </Section>
  );
}
