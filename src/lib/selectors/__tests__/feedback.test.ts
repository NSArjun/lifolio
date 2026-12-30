import { describe, expect, it } from "vitest";
import { FEEDBACK_TO, mailtoFor, sendFeedback, subjectFor } from "@/lib/feedback";

const draft = { kind: "bug" as const, message: "  Streak reset at midnight  ", email: "a@b.co", context: "web · 0.1.0" };

describe("feedback", () => {
  it("builds a labelled subject", () => {
    expect(subjectFor(draft)).toBe("[Lifolio] Bug report");
  });
  it("prefills a mailto link to the inbox", () => {
    const url = mailtoFor(draft);
    expect(url.startsWith(`mailto:${FEEDBACK_TO}?subject=`)).toBe(true);
    const body = decodeURIComponent(url.split("&body=")[1]);
    expect(body).toContain("Streak reset at midnight");
    expect(body).toContain("Reply to: a@b.co");
    expect(body).toContain("Sent from: web · 0.1.0");
  });
  it("falls back to mailto without a Web3Forms key", async () => {
    await expect(sendFeedback(draft, "")).resolves.toBe("mailto");
  });
});
