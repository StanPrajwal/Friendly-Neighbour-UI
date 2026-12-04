import { Tournament, TournamentStatus, TournamentTeamStatus } from "@/types";

export const STATUS_LABEL: Record<TournamentStatus, string> = {
  DRAFT: "Draft",
  REGISTRATION_OPEN: "Registration open",
  REGISTRATION_CLOSED: "Registration closed",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const TEAM_STATUS_LABEL: Record<TournamentTeamStatus, string> = {
  PENDING: "Waiting for approval",
  APPROVED: "In",
  WAITLIST: "Waitlist",
  REJECTED: "Not accepted",
  WITHDRAWN: "Withdrawn",
};

/** "5 Dec – 6 Dec". Dates are calendar days, read as UTC so no timezone shifts them. */
export function tournamentDates(t: Pick<Tournament, "start_date" | "end_date">): string {
  const fmt = (d: string) =>
    new Date(`${d}T00:00:00Z`).toLocaleDateString(undefined, { day: "numeric", month: "short", timeZone: "UTC" });
  return t.start_date === t.end_date ? fmt(t.start_date) : `${fmt(t.start_date)} – ${fmt(t.end_date)}`;
}

/** Fixtures are shown in venue time (the backend schedules them in India time). */
export const VENUE_TZ = "Asia/Kolkata";
const VENUE_OFFSET = "+05:30";

/** "+1.234", "-0.500", or "–" before a team has batted and bowled. */
export function formatNrr(nrr: number | null | undefined): string {
  if (nrr === null || nrr === undefined) return "–";
  return `${nrr > 0 ? "+" : ""}${nrr.toFixed(3)}`;
}

/** "Sat 5 Dec" in venue time. */
export function fixtureDay(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: VENUE_TZ });
}

/** "7:00 am" in venue time. */
export function fixtureTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: VENUE_TZ });
}

/** Fixtures grouped by venue day, in schedule order. Unscheduled ones go last. */
export function groupFixturesByDay<T extends { scheduled_at?: string | null; number: number }>(
  fixtures: T[]
): { day: string; fixtures: T[] }[] {
  const sorted = [...fixtures].sort((a, b) => {
    const ta = a.scheduled_at ? Date.parse(a.scheduled_at) : Infinity;
    const tb = b.scheduled_at ? Date.parse(b.scheduled_at) : Infinity;
    return ta - tb || a.number - b.number;
  });
  const groups: { day: string; fixtures: T[] }[] = [];
  for (const f of sorted) {
    const day = f.scheduled_at ? fixtureDay(f.scheduled_at) : "Not scheduled";
    const last = groups[groups.length - 1];
    if (last && last.day === day) last.fixtures.push(f);
    else groups.push({ day, fixtures: [f] });
  }
  return groups;
}

/** ISO time -> "2026-12-05T07:00" in venue time, for a datetime-local input. */
export function toVenueInput(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: VENUE_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** A datetime-local value typed in venue time -> ISO with the venue offset. */
export function fromVenueInput(value: string): string {
  return `${value}:00${VENUE_OFFSET}`;
}
