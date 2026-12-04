import { describe, expect, it } from "vitest";
import { formatNrr, fromVenueInput, groupFixturesByDay, toVenueInput } from "./tournaments";

describe("tournament display helpers", () => {
  it("writes net run rate with a sign and three decimals", () => {
    expect(formatNrr(1.2345)).toBe("+1.234");
    expect(formatNrr(-0.5)).toBe("-0.500");
    expect(formatNrr(0)).toBe("0.000");
    expect(formatNrr(null)).toBe("–");
  });

  it("groups fixtures by venue day, in time order", () => {
    const groups = groupFixturesByDay([
      { number: 3, scheduled_at: "2026-12-06T01:30:00Z" }, // Sun 7:00 IST
      { number: 2, scheduled_at: "2026-12-05T02:30:00Z" }, // Sat 8:00 IST
      { number: 1, scheduled_at: "2026-12-05T01:30:00Z" }, // Sat 7:00 IST
      { number: 4, scheduled_at: null },
      { number: 5, scheduled_at: "2026-12-05T19:00:00Z" }, // Sun 00:30 IST, not Saturday
    ]);
    expect(groups.map((g) => g.fixtures.map((f) => f.number))).toEqual([[1, 2], [5, 3], [4]]);
    expect(groups[2].day).toBe("Not scheduled");
  });

  it("round-trips a time through the venue-time input", () => {
    expect(toVenueInput("2026-12-05T01:30:00Z")).toBe("2026-12-05T07:00");
    expect(fromVenueInput("2026-12-05T07:00")).toBe("2026-12-05T07:00:00+05:30");
    expect(Date.parse(fromVenueInput(toVenueInput("2026-12-05T13:45:00Z")))).toBe(Date.parse("2026-12-05T13:45:00Z"));
  });
});
