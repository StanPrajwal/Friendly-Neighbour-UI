import { CricketFormItem, FootballFormItem } from "@/types";

/** "–" for numbers that don't exist yet (e.g. a batting average before the first dismissal). */
export function statOrDash(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined) return "–";
  return Number.isInteger(value) ? String(value) : value.toFixed(digits);
}

export function highScore(runs: number, notOut: boolean, played: boolean): string {
  if (!played) return "–";
  return `${runs}${notOut ? "*" : ""}`;
}

/** Overs from a legal-ball count, in cricket notation: 75 balls -> "12.3". */
export function oversFromBalls(balls: number): string {
  const rest = balls % 6;
  return rest ? `${Math.floor(balls / 6)}.${rest}` : String(balls / 6);
}

/** Compact recent-form chip: "42*", "2/18", "17 · 1/9", or "DNB" when they did neither. */
export function cricketFormLabel(item: CricketFormItem): string {
  const parts: string[] = [];
  if (item.batted) parts.push(`${item.runs}${item.not_out ? "*" : ""}`);
  if (item.balls_bowled > 0) parts.push(`${item.wickets}/${item.runs_conceded}`);
  return parts.join(" · ") || "DNB";
}

export function footballFormLabel(item: FootballFormItem): string {
  const parts: string[] = [];
  if (item.goals) parts.push(`${item.goals}G`);
  if (item.assists) parts.push(`${item.assists}A`);
  if (item.red_cards) parts.push("🟥");
  else if (item.yellow_cards) parts.push("🟨");
  return parts.join(" ") || "–";
}
