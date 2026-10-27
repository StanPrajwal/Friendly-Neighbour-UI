"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, Plus, Trophy, Users } from "lucide-react";
import { api } from "@/lib/api";
import { formatSummary } from "@/lib/share";
import { STATUS_LABEL, tournamentDates } from "@/lib/tournaments";
import { Tournament } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";

const TournamentCard: React.FC<{ t: Tournament }> = ({ t }) => (
  <Link
    href={`/tournaments/${t.id}`}
    className="block p-4 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors space-y-2"
  >
    <div className="flex items-start justify-between gap-2">
      <h3 className="font-bold text-zinc-100">{t.name}</h3>
      <Badge variant={t.status === "REGISTRATION_OPEN" ? "football" : "neutral"}>{STATUS_LABEL[t.status]}</Badge>
    </div>
    <p className="text-xs text-zinc-400">
      {t.sport?.name} · {t.match_format} · {formatSummary(t)}
    </p>
    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-300">
      <span className="flex items-center gap-1">
        <Calendar className="w-3.5 h-3.5 text-zinc-500" /> {tournamentDates(t)}
      </span>
      {t.city && (
        <span className="flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-zinc-500" /> {t.city}
        </span>
      )}
      <span className="flex items-center gap-1">
        <Users className="w-3.5 h-3.5 text-zinc-500" />
        {t.counts.approved}/{t.team_cap} teams
        {t.counts.waitlist > 0 && ` · ${t.counts.waitlist} waiting`}
      </span>
    </div>
  </Link>
);

export default function TournamentsPage() {
  const { user } = useAuth();
  const [open, setOpen] = useState<Tournament[] | null>(null);
  const [mine, setMine] = useState<Tournament[]>([]);

  useEffect(() => {
    api.getTournaments().then(setOpen).catch(() => setOpen([]));
  }, []);
  useEffect(() => {
    if (!user) return;
    api.getMyTournaments().then(setMine).catch(() => setMine([]));
  }, [user]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-100 tracking-tight">Tournaments</h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Pools, knockouts and finals for 4 to 100+ teams. Captains register through a link; players don&apos;t need accounts.
          </p>
        </div>
        <Link href="/tournaments/create">
          <Button size="md">
            <Plus className="w-4 h-4 mr-1.5" /> Organize tournament
          </Button>
        </Link>
      </div>

      {user && mine.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-zinc-100">Yours</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {mine.map((t) => (
              <TournamentCard key={t.id} t={t} />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-bold text-zinc-100">Open and upcoming</h2>
        {open === null ? (
          <LoadingSpinner message="Loading tournaments..." className="py-10" />
        ) : open.length === 0 ? (
          <EmptyState icon={Trophy} title="No tournaments yet" description="Organize one and share the registration link with captains." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {open.map((t) => (
              <TournamentCard key={t.id} t={t} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
