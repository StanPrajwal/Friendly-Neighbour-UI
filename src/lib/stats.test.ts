import { describe, expect, it } from "vitest";
import { cricketFormLabel, footballFormLabel, highScore, oversFromBalls, statOrDash } from "./stats";

const cricketItem = {
  match_id: "m",
  match_date: "2026-10-01T00:00:00Z",
  match_format: "Box Cricket",
  batted: false,
  runs: 0,
  balls_faced: 0,
  not_out: false,
  balls_bowled: 0,
  wickets: 0,
  runs_conceded: 0,
};

describe("stat formatting", () => {
  it("shows a dash for stats that don't exist yet", () => {
    expect(statOrDash(null)).toBe("–");
    expect(statOrDash(12)).toBe("12");
    expect(statOrDash(27.456)).toBe("27.46");
  });

  it("marks not-out high scores with a star", () => {
    expect(highScore(64, true, true)).toBe("64*");
    expect(highScore(64, false, true)).toBe("64");
    expect(highScore(0, false, false)).toBe("–");
  });

  it("writes overs in cricket notation", () => {
    expect(oversFromBalls(75)).toBe("12.3");
    expect(oversFromBalls(12)).toBe("2");
    expect(oversFromBalls(0)).toBe("0");
  });

  it("summarises a match in the form strip", () => {
    expect(cricketFormLabel({ ...cricketItem, batted: true, runs: 42, not_out: true })).toBe("42*");
    expect(cricketFormLabel({ ...cricketItem, balls_bowled: 18, wickets: 2, runs_conceded: 18 })).toBe("2/18");
    expect(cricketFormLabel({ ...cricketItem, batted: true, runs: 17, balls_bowled: 6, wickets: 1, runs_conceded: 9 })).toBe(
      "17 · 1/9"
    );
    expect(cricketFormLabel(cricketItem)).toBe("DNB");
  });

  it("summarises football form", () => {
    const base = { match_id: "m", match_date: "", match_format: "5-a-side", goals: 0, assists: 0, yellow_cards: 0, red_cards: 0 };
    expect(footballFormLabel({ ...base, goals: 2, assists: 1 })).toBe("2G 1A");
    expect(footballFormLabel({ ...base, yellow_cards: 1 })).toBe("🟨");
    expect(footballFormLabel(base)).toBe("–");
  });
});
