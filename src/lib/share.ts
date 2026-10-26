import { Match } from "@/types";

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
