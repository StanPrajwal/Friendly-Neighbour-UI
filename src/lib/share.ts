import { Match, Tournament } from "@/types";

type ShareableMatch = Pick<
  Match,
  "title" | "match_format" | "venue_name" | "city" | "scheduled_start_time" | "available_slots" | "total_slots" | "status"
> & { sport?: { slug: string } | null };

const SPORT_EMOJI: Record<string, string> = { cricket: "🏏", football: "⚽" };

/** The invite message people paste into a WhatsApp group. WhatsApp renders *text* as bold. */
export function buildMatchInviteText(match: ShareableMatch, url: string, timeZone?: string): string {
  const start = new Date(match.scheduled_start_time);
  const day = start.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone });
  const time = start.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone });
  const place = match.city ? `${match.venue_name}, ${match.city}` : match.venue_name;
  const emoji = SPORT_EMOJI[match.sport?.slug ?? ""] ?? "🏅";

  const spots =
    match.status === "CANCELLED"
      ? "❌ This match has been cancelled"
      : match.available_slots > 0
      ? `👥 ${match.available_slots} of ${match.total_slots} spots left`
      : "👥 Full, waitlist open";
  const cta =
    match.status === "CANCELLED"
      ? url
      : match.available_slots > 0
      ? `Join here, no sign-up needed: ${url}`
      : `Join the waitlist: ${url}`;

  return [
    `${emoji} *${match.title}* (${match.match_format})`,
    `📅 ${day}, ${time}`,
    `📍 ${place}`,
    spots,
    "",
    cta,
  ].join("\n");
}

/** Opens WhatsApp (app on phones, web on desktop) with the message ready to send to any chat. */
export function whatsappShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

type ShareableTournament = Pick<
  Tournament,
  "name" | "match_format" | "city" | "venue_name" | "start_date" | "end_date" | "spots_left" | "format" | "pool_count" | "advance_per_pool"
> & { sport?: { slug: string } | null };

/** "2 pools, top 2 of each to the knockout" — the format in plain words. */
export function formatSummary(t: Pick<Tournament, "format" | "pool_count" | "advance_per_pool">): string {
  if (t.format === "KNOCKOUT") return "Knockout";
  if (t.format === "LEAGUE") return "League, top 2 play the final";
  const pools = t.pool_count ?? 1;
  const advance = t.advance_per_pool ?? 2;
  return pools === 1
    ? `One pool, top ${advance} to the knockout`
    : `${pools} pools, top ${advance} of each to the knockout`;
}

function dateRange(start: string, end: string): string {
  // Dates are plain calendar days (YYYY-MM-DD); read them as UTC so no timezone shifts the day
  const fmt = (d: string) =>
    new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
  return start === end ? fmt(start) : `${fmt(start)} to ${fmt(end)}`;
}

/** Registration message for a WhatsApp group of captains. */
export function buildTournamentInviteText(t: ShareableTournament, url: string): string {
  const emoji = SPORT_EMOJI[t.sport?.slug ?? ""] ?? "🏆";
  const place = [t.venue_name, t.city].filter(Boolean).join(", ");
  return [
    `${emoji} *${t.name}* (${t.match_format})`,
    `📅 ${dateRange(t.start_date, t.end_date)}`,
    ...(place ? [`📍 ${place}`] : []),
    `🏆 ${formatSummary(t)}`,
    t.spots_left > 0 ? `👥 ${t.spots_left} team spots left` : "👥 Full, waitlist open",
    "",
    `Captains, register your team here: ${url}`,
  ].join("\n");
}

/** Message a captain sends one player so they can claim their profile and stats. */
export function buildClaimText(playerName: string, teamName: string, tournamentName: string, url: string): string {
  return [
    `Hi ${playerName}! You're in ${teamName} for *${tournamentName}*.`,
    "Your runs, wickets and match ratings are saved on Friendly Neighbour.",
    `Claim your profile to keep them: ${url}`,
  ].join("\n");
}
