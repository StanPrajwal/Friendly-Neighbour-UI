"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Crown, Shield, Trash2, UserPlus, Users } from "lucide-react";
import { api } from "@/lib/api";
import { buildClaimText } from "@/lib/share";
import { TEAM_STATUS_LABEL } from "@/lib/tournaments";
import { PlayersAddResult, Tournament, TournamentPlayer, TournamentTeam } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { ShareLinkButtons } from "@/components/tournaments/ShareLinkButtons";

const EDITABLE = ["DRAFT", "REGISTRATION_OPEN", "REGISTRATION_CLOSED"];

/** "Send claim link" for one unclaimed player: fetch the link once, then share or copy it. */
const ClaimLinkButton: React.FC<{ t: Tournament; team: TournamentTeam; player: TournamentPlayer }> = ({ t, team, player }) => {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (url) {
    return (
      <ShareLinkButtons
        text={() => buildClaimText(player.display_name, team.name, t.name, url)}
        whatsappLabel="Send"
        copyLabel="Copy"
      />
    );
  }
  return (
    <span className="flex items-center gap-2">
      <button
        type="button"
        className="text-xs font-semibold text-emerald-400 hover:underline"
        onClick={async () => {
          try {
            const link = await api.getPlayerClaimLink(t.id, team.id, player.id);
            setUrl(`${window.location.origin}/claim/${link.token}`);
          } catch (err: unknown) {
            setError((err as { message?: string }).message || "Could not make the link.");
          }
        }}
      >
        Claim link
      </button>
      {error && <span className="text-[11px] text-red-400">{error}</span>}
    </span>
  );
};

export default function TournamentTeamPage({ params }: { params: Promise<{ id: string; teamId: string }> }) {
  const { id, teamId } = use(params);
  const { user } = useAuth();
  const [data, setData] = useState<{ t: Tournament; team: TournamentTeam } | null>(null);
  const [missing, setMissing] = useState(false);
  const [version, setVersion] = useState(0);
  const [paste, setPaste] = useState("");
  const [adding, setAdding] = useState(false);
  const [result, setResult] = useState<PlayersAddResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.getTournament(id), api.getTournamentTeam(id, teamId)])
      .then(([t, team]) => !cancelled && setData({ t, team }))
      .catch(() => !cancelled && setMissing(true));
    return () => {
      cancelled = true;
    };
  }, [id, teamId, user, version]);
  const reload = () => setVersion((v) => v + 1);

  if (missing) {
    return (
      <div className="max-w-md mx-auto py-12">
        <EmptyState icon={Users} title="Team not found" description="It may be waiting for approval, or the link is wrong." />
      </div>
    );
  }
  if (!data) return <LoadingSpinner message="Loading team..." className="py-20" />;

  const { t, team } = data;
  const players = team.players ?? [];
  const canManage = !!user && (team.captain_id === user.id || t.is_organizer);
  const editable = EDITABLE.includes(t.status) && ["PENDING", "APPROVED", "WAITLIST"].includes(team.status);
  const unclaimed = players.filter((p) => !p.claimed).length;

  const run = async (fn: () => Promise<unknown>) => {
    setError(null);
    try {
      await fn();
      reload();
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Something went wrong.");
    }
  };

  const addPlayers = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdding(true);
    setError(null);
    try {
      const res = await api.addTournamentPlayers(t.id, team.id, paste);
      setResult(res);
      if (res.added.length) setPaste("");
      reload();
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Could not add players.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link href={`/tournaments/${t.id}`} className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200">
        <ArrowLeft className="w-3.5 h-3.5" /> {t.name}
      </Link>

      <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-zinc-100">{team.name}</h1>
          <p className="text-xs text-zinc-400">
            Captain {team.captain_name} · {team.player_count} of {t.roster_min}–{t.roster_max} players
            {!team.roster_complete && <span className="text-amber-300"> · needs {t.roster_min - team.player_count} more</span>}
          </p>
        </div>
        <Badge variant={team.status === "APPROVED" ? "football" : team.status === "WAITLIST" ? "cricket" : "neutral"}>
          {TEAM_STATUS_LABEL[team.status]}
          {team.waitlist_position ? ` #${team.waitlist_position}` : ""}
        </Badge>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {canManage && editable && (
        <Card>
          <CardHeader
            title="Add players"
            description="One per line. Add a phone number after a comma to avoid duplicates; players never need to sign up."
          />
          <form onSubmit={addPlayers} className="space-y-3">
            <textarea
              value={paste}
              onChange={(e) => setPaste(e.target.value)}
              rows={5}
              maxLength={4000}
              required
              placeholder={"Ravi Kumar, 98765 43210\nArjun Rao\nKiran"}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
            />
            <Button type="submit" size="sm" isLoading={adding} disabled={team.player_count >= t.roster_max}>
              <UserPlus className="w-3.5 h-3.5 mr-1" /> Add players
            </Button>
          </form>
          {result && (
            <div className="mt-3 space-y-1 text-xs">
              {result.added.length > 0 && <p className="text-emerald-400">Added {result.added.length}.</p>}
              {result.warnings.map((w) => (
                <p key={w} className="text-amber-300">
                  Check: {w}
                </p>
              ))}
              {result.skipped.map((s) => (
                <p key={s} className="text-red-400">
                  Not added: {s}
                </p>
              ))}
            </div>
          )}
        </Card>
      )}

      <Card>
        <CardHeader
          title="Squad"
          description={
            canManage && unclaimed > 0
              ? `${unclaimed} player${unclaimed === 1 ? " hasn't" : "s haven't"} claimed their profile yet. Send them their link so their stats stay theirs.`
              : undefined
          }
        />
        <div className="divide-y divide-zinc-800">
          {players.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div className="flex items-center gap-2 min-w-0">
                {p.is_captain ? (
                  <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                ) : p.is_vice_captain ? (
                  <Shield className="w-4 h-4 text-sky-400 shrink-0" />
                ) : (
                  <span className="w-4 shrink-0" />
                )}
                <span className="text-sm text-zinc-100 truncate">
                  {p.jersey_number != null && <span className="text-zinc-500">#{p.jersey_number} </span>}
                  {p.display_name}
                </span>
                {p.phone && <span className="text-[11px] text-zinc-500">{p.phone}</span>}
                {!p.claimed && <span className="text-[11px] text-zinc-500">· not claimed</span>}
              </div>
              {canManage && (
                <div className="flex items-center gap-3">
                  {!p.claimed && <ClaimLinkButton t={t} team={team} player={p} />}
                  {!p.is_captain && (
                    <button
                      type="button"
                      onClick={() => run(() => api.updateTournamentPlayer(t.id, team.id, p.id, { is_vice_captain: !p.is_vice_captain }))}
                      className="text-xs text-zinc-400 hover:text-zinc-100"
                    >
                      {p.is_vice_captain ? "Remove VC" : "Make VC"}
                    </button>
                  )}
                  {!p.is_captain && editable && (
                    <button
                      type="button"
                      title="Remove player"
                      aria-label={`Remove ${p.display_name}`}
                      onClick={() => confirm(`Remove ${p.display_name}?`) && run(() => api.removeTournamentPlayer(t.id, team.id, p.id))}
                      className="p-1 text-zinc-500 hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      {canManage && editable && (
        <div className="flex justify-end">
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              confirm(`Withdraw ${team.name} from ${t.name}? The next team on the waitlist takes your place.`) &&
              run(() => api.withdrawTournamentTeam(t.id, team.id))
            }
          >
            Withdraw team
          </Button>
        </div>
      )}
    </div>
  );
}
