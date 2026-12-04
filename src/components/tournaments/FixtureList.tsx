"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronRight, Clock, MapPin } from "lucide-react";
import { api } from "@/lib/api";
import { fixtureTime, fromVenueInput, groupFixturesByDay, toVenueInput } from "@/lib/tournaments";
import { Fixture, FixtureSide } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const LIVE = "LIVE";
const STARTED = ["LIVE", "COMPLETED", "CANCELLED"];

const Side: React.FC<{ side: FixtureSide; won: boolean; lost: boolean }> = ({ side, won, lost }) => (
  <span className="flex items-center justify-between gap-2">
    <span className={`truncate ${won ? "font-bold text-zinc-100" : lost ? "text-zinc-400" : "text-zinc-200"}`}>
      {side.name ?? side.source ?? "To be decided"}
    </span>
    {side.score && (
      <span className={`shrink-0 whitespace-nowrap tabular-nums text-xs ${won ? "text-zinc-100 font-semibold" : "text-zinc-400"}`}>
        {side.score}
      </span>
    )}
  </span>
);

/** Organizer: move one game to another time or ground. */
const MoveFixture: React.FC<{ tournamentId: string; fixture: Fixture; onDone: () => void }> = ({ tournamentId, fixture, onDone }) => {
  const [when, setWhen] = useState(fixture.scheduled_at ? toVenueInput(fixture.scheduled_at) : "");
  const [ground, setGround] = useState(String(fixture.ground ?? 1));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.updateTournamentFixture(tournamentId, fixture.id, {
        scheduled_at: when ? fromVenueInput(when) : undefined,
        ground: Number(ground) || undefined,
      });
      onDone();
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Couldn't move the game.");
      setBusy(false);
    }
  };

  const field = "px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs";
  return (
    <div className="flex flex-wrap items-center gap-2 pt-2">
      <input type="datetime-local" aria-label="New time" value={when} onChange={(e) => setWhen(e.target.value)} className={field} />
      <input
        type="number"
        aria-label="Ground"
        min={1}
        max={50}
        value={ground}
        onChange={(e) => setGround(e.target.value)}
        className={`${field} w-20`}
      />
      <Button size="sm" isLoading={busy} onClick={save}>
        Save
      </Button>
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  );
};

export const FixtureList: React.FC<{
  tournamentId: string;
  fixtures: Fixture[];
  isOrganizer: boolean;
  showPool: boolean;
  multipleGrounds: boolean;
  highlightTeamId?: string | null;
  onChanged: () => void;
}> = ({ tournamentId, fixtures, isOrganizer, showPool, multipleGrounds, highlightTeamId, onChanged }) => {
  const [moving, setMoving] = useState<string | null>(null);
  const [mineOnly, setMineOnly] = useState(false);
  const shown = mineOnly && highlightTeamId
    ? fixtures.filter((f) => f.home.team_id === highlightTeamId || f.away.team_id === highlightTeamId)
    : fixtures;

  return (
    <div className="space-y-4">
      {highlightTeamId && (
        <label className="flex items-center gap-2 text-xs text-zinc-300">
          <input type="checkbox" checked={mineOnly} onChange={(e) => setMineOnly(e.target.checked)} className="accent-emerald-500" />
          Only my team&apos;s games
        </label>
      )}
      {groupFixturesByDay(shown).map((group) => (
        <Card key={group.day} className="space-y-1">
          <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-400 pb-1">{group.day}</h3>
          <div className="divide-y divide-zinc-800/80">
            {group.fixtures.map((f) => {
              const status = f.match_status ?? "";
              const won = (id?: string | null) => !!id && f.winner_team_id === id;
              const lost = (id?: string | null) => !!f.winner_team_id && !!id && f.winner_team_id !== id;
              const mine = highlightTeamId && (f.home.team_id === highlightTeamId || f.away.team_id === highlightTeamId);
              return (
                <div key={f.id} className={`py-2.5 ${mine ? "bg-emerald-950/20 -mx-2 px-2 rounded-lg" : ""}`}>
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0 space-y-0.5 text-sm">
                      <p className="flex flex-wrap items-center gap-x-1.5 text-[11px] text-zinc-500">
                        <span className="flex items-center gap-1 text-zinc-300 font-semibold">
                          <Clock className="w-3 h-3" /> {f.scheduled_at ? fixtureTime(f.scheduled_at) : "Time TBC"}
                        </span>
                        {multipleGrounds && f.ground && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> Ground {f.ground}
                          </span>
                        )}
                        <span>· Match {f.number}</span>
                        {showPool && f.pool && <span>· Pool {f.pool}</span>}
                        {status === LIVE && <span className="text-red-400 font-semibold">· Live</span>}
                      </p>
                      <Side side={f.home} won={won(f.home.team_id)} lost={lost(f.home.team_id)} />
                      <Side side={f.away} won={won(f.away.team_id)} lost={lost(f.away.team_id)} />
                      {f.result && <p className="text-xs text-zinc-300">{f.result}</p>}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {isOrganizer && !STARTED.includes(status) && (
                        <Button size="sm" variant="ghost" onClick={() => setMoving(moving === f.id ? null : f.id)}>
                          Move
                        </Button>
                      )}
                      {f.match_id && (
                        <Link
                          href={`/matches/${f.match_id}`}
                          aria-label={`Open match ${f.number}`}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      )}
                    </div>
                  </div>
                  {moving === f.id && (
                    <MoveFixture
                      tournamentId={tournamentId}
                      fixture={f}
                      onDone={() => {
                        setMoving(null);
                        onChanged();
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      ))}
    </div>
  );
};
