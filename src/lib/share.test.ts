import { describe, expect, it } from "vitest";
import { buildClaimText, buildMatchInviteText, buildTournamentInviteText, formatSummary, whatsappShareUrl } from "./share";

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

describe("tournament messages", () => {
  const t = {
    name: "Koramangala Cup",
    match_format: "Box Cricket, 6 overs",
    city: "Bengaluru",
    venue_name: "Turf Club",
    start_date: "2026-12-05",
    end_date: "2026-12-06",
    spots_left: 4,
    format: "POOLS_KNOCKOUT" as const,
    pool_count: 2,
    advance_per_pool: 2,
    sport: { slug: "cricket" },
  };

  it("describes the format in plain words", () => {
    expect(formatSummary(t)).toBe("2 pools, top 2 of each to the knockout");
    expect(formatSummary({ ...t, pool_count: 1 })).toBe("One pool, top 2 to the knockout");
    expect(formatSummary({ ...t, format: "KNOCKOUT" })).toBe("Knockout");
    expect(formatSummary({ ...t, format: "LEAGUE" })).toBe("League, top 2 play the final");
  });

  it("invites captains with dates, place and spots left", () => {
    const text = buildTournamentInviteText(t, "https://x.app/tournaments/1");
    expect(text).toContain("🏏 *Koramangala Cup* (Box Cricket, 6 overs)");
    expect(text).toContain("📅 5 Dec to 6 Dec");
    expect(text).toContain("📍 Turf Club, Bengaluru");
    expect(text).toContain("👥 4 team spots left");
    expect(text).toContain("register your team here: https://x.app/tournaments/1");
    expect(buildTournamentInviteText({ ...t, spots_left: 0 }, "u")).toContain("Full, waitlist open");
  });

  it("tells a player how to claim their stats", () => {
    const text = buildClaimText("Ravi", "Strikers", "Koramangala Cup", "https://x.app/claim/abc");
    expect(text).toContain("Hi Ravi! You're in Strikers for *Koramangala Cup*.");
    expect(text).toContain("https://x.app/claim/abc");
  });
});
