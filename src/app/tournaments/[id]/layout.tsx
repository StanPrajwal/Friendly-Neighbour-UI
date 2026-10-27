import type { Metadata } from "next";
import { Tournament } from "@/types";
import { formatSummary } from "@/lib/share";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
// Preview images need an absolute URL, so they are only added once the public site URL is known
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;

type Props = {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
};

/** Link previews for the registration link captains get on WhatsApp (they don't run JavaScript). */
export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { id } = await params;
  try {
    const res = await fetch(`${API_BASE_URL}/tournaments/${encodeURIComponent(id)}`, { next: { revalidate: 60 } });
    if (!res.ok) return {};
    const t: Tournament = await res.json();
    const place = [t.venue_name, t.city].filter(Boolean).join(", ");
    const spots = t.registration_open
      ? t.spots_left > 0
        ? `${t.spots_left} team spots left. Captains, register here.`
        : "Full, waitlist open."
      : "";
    const description = [t.match_format, formatSummary(t), place, spots].filter(Boolean).join(" · ");
    return {
      title: `${t.name} | Friendly Neighbour`,
      description,
      ...(SITE_URL && { metadataBase: new URL(SITE_URL) }),
      openGraph: {
        title: t.name,
        description,
        siteName: "Friendly Neighbour",
        type: "website",
        ...(SITE_URL && { url: `/tournaments/${t.id}`, images: ["/icon-512.png"] }),
      },
    };
  } catch {
    return {};
  }
}

export default function TournamentLayout({ children }: Props) {
  return children;
}
