"use client";

import React, { useState } from "react";
import { Shuffle, ListOrdered, Hand } from "lucide-react";
import { api } from "@/lib/api";
import { DrawMethod, PoolsRead, PoolTeam, Tournament } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";

const METHODS: { key: DrawMethod; label: string; help: string; icon: React.ElementType }[] = [
  { key: "RANDOM", label: "Random", help: "Teams are shuffled into pools.", icon: Shuffle },
  {
    key: "SEEDED",
    label: "Seeded",
    help: "Strongest teams (by their players' match ratings) are spread across pools, so the best don't meet early.",
    icon: ListOrdered,
  },
  { key: "MANUAL", label: "Pick myself", help: "Choose each team's pool.", icon: Hand },
];

const selectClass =
  "px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs focus:outline-hidden focus:ring-1 focus:ring-emerald-500";

/** The pools, and (for the organizer, before fixtures) the draw. */
export const PoolsCard: React.FC<{ tournament: Tournament; pools: PoolsRead; onChanged: () => void }> = ({
  tournament,
  pools,
  onChanged,
}) => {
  const [method, setMethod] = useState<DrawMethod>("RANDOM");
  const [manual, setManual] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const drawn = pools.pools.length > 0;
  const allTeams: (PoolTeam & { pool?: string })[] = [
    ...pools.pools.flatMap((p) => p.teams.map((team) => ({ ...team, pool: p.name }))),
    ...pools.unassigned,
  ];
  const poolCount = tournament.format === "LEAGUE" ? 1 : Math.max(1, Math.min(tournament.pool_count ?? 1, allTeams.length));
  const letters = Array.from({ length: poolCount }, (_, i) => String.fromCharCode(65 + i));
  const single = tournament.format === "LEAGUE" || poolCount === 1;

  const draw = async () => {
    setBusy(true);
    setError(null);
    try {
      const assignments =
        method === "MANUAL"
          ? Object.fromEntries(allTeams.map((team) => [team.id, manual[team.id] ?? team.pool ?? letters[0]]))
          : undefined;
      await api.drawTournamentPools(tournament.id, { method, assignments });
      onChanged();
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Couldn't draw the pools.");
    } finally {
      setBusy(false);
    }
  };

  if (!drawn && !pools.can_draw) return null;

  return (
    <Card className="space-y-4">
      <CardHeader
        title={single ? "Teams in the league" : "Pools"}
        description={
          pools.can_draw
            ? drawn
              ? "You can redraw until the fixtures are made."
              : single
              ? "Everyone plays everyone. Confirm the teams to set up the league."
              : `Split the ${allTeams.length} approved teams into ${poolCount} pools.`
            : undefined
        }
      />

      {drawn && (
        <div className={`grid gap-3 ${single ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
          {pools.pools.map((p) => (
            <div key={p.name} className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800">
              {!single && <h4 className="text-xs font-bold text-emerald-400 mb-1.5">Pool {p.name}</h4>}
              <ul className="space-y-1">
                {p.teams.map((team) => (
                  <li key={team.id} className="flex items-center justify-between text-sm text-zinc-200">
                    <span>{team.name}</span>
                    {team.rating != null && <span className="text-[11px] text-zinc-500">rating {team.rating.toFixed(1)}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {pools.unassigned.length > 0 && drawn && (
        <p className="text-xs text-amber-300">
          Not in a pool yet: {pools.unassigned.map((x) => x.name).join(", ")}. Redraw to include them.
        </p>
      )}

      {pools.can_draw && (
        <div className="space-y-3 pt-1">
          {!single && (
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="How to draw the pools">
              {METHODS.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  role="radio"
                  aria-checked={method === m.key}
                  onClick={() => setMethod(m.key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                    method === m.key
                      ? "bg-emerald-500/15 border-emerald-500/60 text-emerald-300"
                      : "bg-zinc-900 border-zinc-700 text-zinc-300 hover:border-zinc-500"
                  }`}
                >
                  <m.icon className="w-3.5 h-3.5" /> {m.label}
                </button>
              ))}
            </div>
          )}
          {!single && <p className="text-xs text-zinc-400">{METHODS.find((m) => m.key === method)?.help}</p>}

          {method === "MANUAL" && !single && (
            <div className="grid gap-1.5 sm:grid-cols-2">
              {allTeams.map((team) => (
                <label key={team.id} className="flex items-center justify-between gap-2 text-sm text-zinc-200">
                  <span className="truncate">{team.name}</span>
                  <select
                    aria-label={`Pool for ${team.name}`}
                    value={manual[team.id] ?? team.pool ?? letters[0]}
                    onChange={(e) => setManual((m) => ({ ...m, [team.id]: e.target.value }))}
                    className={selectClass}
                  >
                    {letters.map((l) => (
                      <option key={l} value={l}>
                        Pool {l}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          )}

          {error && <p className="text-xs text-red-400">{error}</p>}
          <Button size="sm" isLoading={busy} onClick={draw} disabled={allTeams.length < 2}>
            {single ? (drawn ? "Refresh teams" : "Confirm teams") : drawn ? "Redraw pools" : "Draw pools"}
          </Button>
        </div>
      )}
    </Card>
  );
};
