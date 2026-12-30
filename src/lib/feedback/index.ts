/** Where feedback, bug reports and ideas from Settings land. */
export const FEEDBACK_TO = "nsarjun3705@gmail.com";

export type FeedbackKind = "feedback" | "bug" | "idea";
export const FEEDBACK_LABEL: Record<FeedbackKind, string> = { feedback: "Feedback", bug: "Bug report", idea: "Enhancement idea" };

export interface FeedbackDraft {
  kind: FeedbackKind;
  message: string;
  /** Optional, so a reply can come back. */
  email?: string;
  /** Where it was sent from: "web" or "android", plus the app version. */
  context: string;
}

export const subjectFor = (d: FeedbackDraft) => `[Lifolio] ${FEEDBACK_LABEL[d.kind]}`;

const bodyFor = (d: FeedbackDraft) =>
  [d.message.trim(), "", "—", `Type: ${FEEDBACK_LABEL[d.kind]}`, d.email ? `Reply to: ${d.email}` : null, `Sent from: ${d.context}`]
    .filter((l) => l !== null)
    .join("\n");

/** A mailto: link that opens the user's mail app with everything filled in. */
export function mailtoFor(d: FeedbackDraft): string {
  return `mailto:${FEEDBACK_TO}?subject=${encodeURIComponent(subjectFor(d))}&body=${encodeURIComponent(bodyFor(d))}`;
}

/**
 * Sends straight to the inbox through Web3Forms when an access key is set
 * (NEXT_PUBLIC_WEB3FORMS_KEY, created for FEEDBACK_TO at web3forms.com).
 * Without a key it returns "mailto" so the caller can open the mail app.
 */
export async function sendFeedback(d: FeedbackDraft, key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY): Promise<"sent" | "mailto"> {
  if (!key) return "mailto";
  const res = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: key,
      subject: subjectFor(d),
      from_name: "Lifolio app",
      ...(d.email ? { email: d.email, replyto: d.email } : {}),
      type: FEEDBACK_LABEL[d.kind],
      message: bodyFor(d),
      botcheck: "",
    }),
  });
  const json = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };
  if (!res.ok || !json.success) throw new Error(json.message || `Couldn't send (${res.status})`);
  return "sent";
}
