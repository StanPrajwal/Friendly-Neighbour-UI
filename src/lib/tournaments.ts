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
