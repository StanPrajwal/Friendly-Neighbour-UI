import { describe, expect, it } from "vitest";
import { buildMatchInviteText, whatsappShareUrl } from "./share";

const match = {
  title: "Sunday Box Cricket",
  match_format: "Box Cricket",
  venue_name: "Koramangala Turf Club",
  city: "Bengaluru",
  scheduled_start_time: "2026-11-01T01:00:00Z",
  available_slots: 3,
  total_slots: 12,
  status: "OPEN" as const,
  sport: { slug: "cricket" },
};
const url = "https://friendlyneighbour.app/matches/abc";

describe("buildMatchInviteText", () => {
  it("lists the match, local time, place, open spots and link", () => {
    const text = buildMatchInviteText(match, url, "Asia/Kolkata");
    expect(text).toContain("🏏 *Sunday Box Cricket* (Box Cricket)");
    expect(text).toContain("Sun, 1 Nov");
    expect(text).toMatch(/6:30\s?am/i);
    expect(text).toContain("📍 Koramangala Turf Club, Bengaluru");
    expect(text).toContain("3 of 12 spots left");
    expect(text).toContain(`no sign-up needed: ${url}`);
  });

  it("points to the waitlist when the match is full", () => {
    const text = buildMatchInviteText({ ...match, available_slots: 0, status: "FULL" }, url);
    expect(text).toContain("Full, waitlist open");
    expect(text).toContain(`Join the waitlist: ${url}`);
  });

  it("does not invite people to a cancelled match", () => {
    const text = buildMatchInviteText({ ...match, status: "CANCELLED" }, url);
    expect(text).toContain("cancelled");
    expect(text).not.toContain("Join");
  });

  it("leaves out the city when there is none", () => {
    const text = buildMatchInviteText({ ...match, city: null, sport: { slug: "football" } }, url);
    expect(text).toContain("📍 Koramangala Turf Club\n");
    expect(text.startsWith("⚽")).toBe(true);
  });
});

describe("whatsappShareUrl", () => {
  it("encodes the whole message, including newlines and the link", () => {
    const shareUrl = whatsappShareUrl("Hi *team*\nhttps://x.y/m?a=1&b=2");
    expect(shareUrl.startsWith("https://wa.me/?text=")).toBe(true);
    expect(decodeURIComponent(shareUrl.split("text=")[1])).toBe("Hi *team*\nhttps://x.y/m?a=1&b=2");
  });
});
