"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, CheckCircle, ChevronRight, MapPin, Swords, Trophy, Users, XCircle } from "lucide-react";
import { api } from "@/lib/api";
import { buildTournamentInviteText, formatSummary } from "@/lib/share";
import { STATUS_LABEL, TEAM_STATUS_LABEL, tournamentDates } from "@/lib/tournaments";
import { Fixture, PoolsRead, StandingsRead, Tournament, TournamentTeam } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { RegisterTeamCard } from "@/components/tournaments/RegisterTeamCard";
import { ShareLinkButtons } from "@/components/tournaments/ShareLinkButtons";
import { PoolsCard } from "@/components/tournaments/PoolsCard";
import { ScheduleCard } from "@/components/tournaments/ScheduleCard";
import { FixtureList } from "@/components/tournaments/FixtureList";
import { StandingsTable } from "@/components/tournaments/StandingsTable";

type Tab = "overview" | "fixtures" | "table";

interface PageData {
  t: Tournament;
  teams: TournamentTeam[];
  pools: PoolsRead;
  fixtures: Fixture[];
  standings: StandingsRead;
}

const TEAM_BADGE: Record<string, "football" | "cricket" | "neutral" | "captain"> = {
  APPROVED: "football",
  WAITLIST: "cricket",
  PENDING: "captain",
  REJECTED: "neutral",
  WITHDRAWN: "neutral",
};

export default function TournamentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const [data, setData] = useState<PageData | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [missing, setMissing] = useState(false);
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.getTournament(id),
      api.getTournamentTeams(id),
      api.getTournamentPools(id),
      api.getTournamentFixtures(id),
      api.getTournamentStandings(id),
    ])
      .then(([t, teams, pools, fixtures, standings]) => {
        if (!cancelled) setData({ t, teams, pools, fixtures: fixtures.fixtures, standings });
      })
      .catch(() => !cancelled && setMissing(true));
    return () => {
      cancelled = true;
    };
  }, [id, user, version]);
  const reload = () => setVersion((v) => v + 1);

  const act = async (key: string, fn: () => Promise<unknown>) => {
    setBusy(key);
    setError(null);
    try {
      await fn();
      reload();
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Something went wrong.");
    } finally {
      setBusy(null);
    }
  };

  if (missing) {
    return (
      <div className="max-w-md mx-auto py-12">
        <EmptyState icon={Trophy} title="Tournament not found" description="It may have been removed, or the link is wrong." />
      </div>
    );
  }
  if (!data) return <LoadingSpinner message="Loading tournament..." className="py-20" />;

  const { t, teams, pools, fixtures, standings } = data;
  const single = t.format === "LEAGUE" || (t.pool_count ?? 1) === 1;
  const tabs: { key: Tab; label: string }[] = [
    { key: "overview", label: "Overview" },
    ...(fixtures.length ? [{ key: "fixtures" as Tab, label: `Fixtures (${fixtures.length})` }] : []),
    ...(fixtures.length ? [{ key: "table" as Tab, label: single ? "Table" : "Tables" }] : []),
  ];
  const activeTab = tabs.some((x) => x.key === tab) ? tab : "overview";
  const link = () => `${window.location.origin}/tournaments/${t.id}`;
  const pending = teams.filter((x) => x.status === "PENDING");
  const others = teams.filter((x) => x.status !== "PENDING");
  const myTeam = teams.find((x) => x.id === t.my_team_id);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/tournaments" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200">
        <ArrowLeft className="w-3.5 h-3.5" /> All tournaments
      </Link>

      <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-black text-zinc-100">{t.name}</h1>
            <p className="text-xs text-zinc-400">
              {t.sport?.name} · {t.match_format} · organized by {t.organizer_name}
            </p>
          </div>
          <Badge variant={t.status === "REGISTRATION_OPEN" ? "football" : "neutral"}>{STATUS_LABEL[t.status]}</Badge>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-300">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-zinc-500" /> {tournamentDates(t)}
          </span>
          {(t.venue_name || t.city) && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-zinc-500" /> {[t.venue_name, t.city].filter(Boolean).join(", ")}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Swords className="w-3.5 h-3.5 text-zinc-500" /> {formatSummary(t)}
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-zinc-500" /> {t.counts.approved}/{t.team_cap} teams
            {t.counts.waitlist > 0 && ` · ${t.counts.waitlist} on the waitlist`}
          </span>
        </div>
        {t.description && <p className="text-sm text-zinc-300">{t.description}</p>}
      </div>

      {tabs.length > 1 && (
        <div role="tablist" aria-label="Tournament sections" className="flex gap-1 p-1 rounded-xl bg-zinc-900 border border-zinc-800 w-fit">
          {tabs.map((x) => (
            <button
              key={x.key}
              role="tab"
              aria-selected={activeTab === x.key}
              onClick={() => setTab(x.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === x.key ? "bg-emerald-500/15 text-emerald-300" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {x.label}
            </button>
          ))}
        </div>
      )}

      {error && <p className="text-sm text-red-400">{error}</p>}

      {activeTab === "fixtures" && (
        <FixtureList
          tournamentId={t.id}
          fixtures={fixtures}
          isOrganizer={t.is_organizer}
          showPool={!single}
          multipleGrounds={(t.grounds ?? 1) > 1}
          highlightTeamId={t.my_team_id}
          onChanged={reload}
        />
      )}

      {activeTab === "table" && <StandingsTable standings={standings} single={single} />}

      {activeTab === "overview" && (
        <>
          {t.is_organizer && (
            <Card>
              <CardHeader
                title="Organizer"
                description={
                  t.status === "REGISTRATION_CLOSED" && t.format !== "KNOCKOUT"
                    ? pools.fixtures_made
                      ? "Fixtures are made. Start the tournament when you're ready."
                      : single
                      ? "Registration is closed. Confirm the teams, then make the fixtures."
                      : "Registration is closed. Draw the pools, then make the fixtures."
                    : t.status === "IN_PROGRESS"
                ? "The tournament is on. Tables update as games are scored; move a game from the Fixtures tab."
                : t.status === "DRAFT" || t.status === "REGISTRATION_OPEN"
                ? "Open registration, then share the link with captains."
                : undefined
                }
              />
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  {t.status === "DRAFT" || (t.status === "REGISTRATION_CLOSED" && !pools.fixtures_made) ? (
                    <Button size="sm" isLoading={busy === "open"} onClick={() => act("open", () => api.setTournamentStatus(t.id, "REGISTRATION_OPEN"))}>
                      {t.status === "DRAFT" ? "Open registration" : "Reopen registration"}
                    </Button>
                  ) : t.status === "REGISTRATION_OPEN" ? (
                    <Button size="sm" variant="outline" isLoading={busy === "close"} onClick={() => act("close", () => api.setTournamentStatus(t.id, "REGISTRATION_CLOSED"))}>
                      Close registration
                    </Button>
                  ) : null}
                  {t.status !== "CANCELLED" && t.status !== "COMPLETED" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => confirm("Cancel this tournament? Teams will see it as cancelled.") && act("cancel", () => api.setTournamentStatus(t.id, "CANCELLED"))}
                    >
                      Cancel tournament
                    </Button>
                  )}
                </div>
                {t.status === "REGISTRATION_OPEN" && (
                  <div className="space-y-2">
                    <p className="text-xs text-zinc-400">Registration link for captains:</p>
                    <ShareLinkButtons text={() => buildTournamentInviteText(t, link())} copyLabel="Copy invite" />
                  </div>
                )}

                {pending.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                      Waiting for your approval ({pending.length})
                    </h4>
                    {pending.map((team) => (
                      <div key={team.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-zinc-950/60 border border-zinc-800">
                        <Link href={`/tournaments/${t.id}/teams/${team.id}`} className="text-sm">
                          <span className="font-semibold text-zinc-100">{team.name}</span>
                          <span className="text-xs text-zinc-400"> · {team.captain_name} · {team.player_count} players</span>
                          {!team.roster_complete && <span className="text-xs text-amber-300"> · under {t.roster_min}</span>}
                        </Link>
                        <span className="flex gap-2">
                          <Button size="sm" isLoading={busy === `a-${team.id}`} onClick={() => act(`a-${team.id}`, () => api.setTournamentTeamStatus(t.id, team.id, "APPROVED"))}>
                            <CheckCircle className="w-3.5 h-3.5 mr-1" /> {t.spots_left > 0 ? "Approve" : "Approve to waitlist"}
                          </Button>
                          <Button size="sm" variant="outline" isLoading={busy === `r-${team.id}`} onClick={() => act(`r-${team.id}`, () => api.setTournamentTeamStatus(t.id, team.id, "REJECTED"))}>
                            <XCircle className="w-3.5 h-3.5 mr-1 text-red-400" /> Reject
                          </Button>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          )}

          {t.is_organizer && <ScheduleCard tournament={t} pools={pools} fixtures={fixtures} onChanged={reload} />}
          {t.format !== "KNOCKOUT" && <PoolsCard tournament={t} pools={pools} onChanged={reload} />}

          {myTeam ? (
            <Link href={`/tournaments/${t.id}/teams/${myTeam.id}`} className="flex items-center justify-between p-4 rounded-2xl bg-emerald-950/30 border border-emerald-800/50">
              <span>
                <span className="block text-xs text-emerald-400 font-semibold">Your team</span>
                <span className="block text-sm font-bold text-zinc-100">
                  {myTeam.name} · {TEAM_STATUS_LABEL[myTeam.status]}
                  {myTeam.waitlist_position ? ` #${myTeam.waitlist_position}` : ""}
                </span>
              </span>
              <ChevronRight className="w-4 h-4 text-zinc-400" />
            </Link>
          ) : (
            t.registration_open && <RegisterTeamCard tournament={t} />
          )}

          <Card>
            <CardHeader title={`Teams (${t.counts.approved}/${t.team_cap})`} description="Waitlisted teams move up, in order, if a team drops out." />
            {others.length === 0 ? (
              <p className="text-xs text-zinc-400">No teams yet.</p>
            ) : (
              <div className="divide-y divide-zinc-800">
                {others.map((team) => (
                  <Link key={team.id} href={`/tournaments/${t.id}/teams/${team.id}`} className="flex items-center justify-between gap-2 py-2.5 hover:bg-zinc-900/60 rounded-lg px-1">
                    <span className="text-sm">
                      <span className="font-semibold text-zinc-100">{team.name}</span>
                      <span className="text-xs text-zinc-400">
                        {" "}· captain {team.captain_name} · {team.player_count} players
                        {team.pool && !single ? ` · Pool ${team.pool}` : ""}
                      </span>
                    </span>
                    <Badge variant={TEAM_BADGE[team.status]}>
                      {TEAM_STATUS_LABEL[team.status]}
                      {team.waitlist_position ? ` #${team.waitlist_position}` : ""}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
