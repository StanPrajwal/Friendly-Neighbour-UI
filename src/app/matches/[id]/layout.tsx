import type { Metadata } from "next";
import { Match } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
// Preview images need an absolute URL, so they are only added once the public site URL is known
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;

type Props = {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
};

/**
 * Link previews: WhatsApp and other apps read these tags (they don't run JavaScript),
 * so a shared match link shows the title, time and open spots instead of a generic card.
 */
export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { id } = await params;
  try {
    const res = await fetch(`${API_BASE_URL}/matches/${encodeURIComponent(id)}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return {};
    const match: Match = await res.json();

    const when = new Date(match.scheduled_start_time).toLocaleString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    });
    const place = match.city ? `${match.venue_name}, ${match.city}` : match.venue_name;
    const spots =
      match.available_slots > 0 ? `${match.available_slots} spots left` : "Full, waitlist open";
    const description = `${match.match_format} · ${when} · ${place} · ${spots}. Join with just your name.`;

    return {
      title: `${match.title} | Friendly Neighbour`,
      description,
      ...(SITE_URL && { metadataBase: new URL(SITE_URL) }),
      openGraph: {
        title: match.title,
        description,
        siteName: "Friendly Neighbour",
        type: "website",
        ...(SITE_URL && { url: `/matches/${match.id}`, images: ["/icon-512.png"] }),
      },
    };
  } catch {
    return {};
  }
}

export default function MatchLayout({ children }: Props) {
  return children;
}
