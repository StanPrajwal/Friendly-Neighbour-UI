"use client";

import React from "react";
import { formatNrr } from "@/lib/tournaments";
import { StandingsRead } from "@/types";
import { Card, CardHeader } from "@/components/ui/Card";

const FORM_STYLE: Record<string, string> = {
  W: "bg-emerald-500/20 text-emerald-300",
  L: "bg-red-500/15 text-red-300",
  T: "bg-zinc-700 text-zinc-200",
  N: "bg-zinc-800 text-zinc-400",
};

/** One points table per pool. Teams in a qualifying place are marked. */
export const StandingsTable: React.FC<{ standings: StandingsRead; single: boolean }> = ({ standings, single }) => {
  const cricket = standings.sport === "cricket";
  if (standings.pools.length === 0) return null;

  return (
    <div className="space-y-4">
      {standings.pools.map((pool) => {
        const notes = pool.rows.filter((r) => r.note);
        return (
          <Card key={pool.pool} className="space-y-3">
            <CardHeader
              title={single ? "Points table" : `Pool ${pool.pool}`}
              description={`${pool.played} of ${pool.total} games played${
                pool.advance ? ` · top ${pool.advance} ${pool.complete ? "went" : "go"} through` : ""
              }`}
            />
            <div className="overflow-x-auto -mx-1">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wide text-zinc-500 text-right">
                    <th className="text-left font-semibold py-1.5 px-1">Team</th>
                    <th className="font-semibold px-1.5" title="Played">P</th>
                    <th className="font-semibold px-1.5" title="Won">W</th>
                    {!cricket && <th className="font-semibold px-1.5" title="Drawn">D</th>}
                    <th className="font-semibold px-1.5" title="Lost">L</th>
                    {cricket && <th className="font-semibold px-1.5 hidden sm:table-cell" title="Tied">T</th>}
                    <th className="font-semibold px-1.5 hidden sm:table-cell" title="No result">NR</th>
                    {cricket ? (
                      <th className="font-semibold px-1.5" title="Net run rate">NRR</th>
                    ) : (
                      <>
                        <th className="font-semibold px-1.5 hidden sm:table-cell" title="Goals for">GF</th>
                        <th className="font-semibold px-1.5 hidden sm:table-cell" title="Goals against">GA</th>
                        <th className="font-semibold px-1.5" title="Goal difference">GD</th>
                      </>
                    )}
                    <th className="font-semibold px-1.5" title="Points">Pts</th>
                    <th className="font-semibold px-1 hidden md:table-cell text-left">Form</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80">
                  {pool.rows.map((r) => (
                    <tr key={r.team_id} className={`text-right tabular-nums ${r.in_qualifying_place ? "" : "text-zinc-400"}`}>
                      <td className="text-left py-2 px-1">
                        <span className="flex items-center gap-2">
                          <span
                            className={`w-5 text-center text-xs font-bold rounded ${
                              r.in_qualifying_place ? "bg-emerald-500/20 text-emerald-300" : "text-zinc-500"
                            }`}
                          >
                            {r.position}
                          </span>
                          <span className={`font-semibold ${r.in_qualifying_place ? "text-zinc-100" : ""}`}>
                            {r.team_name}
                            {r.note && <sup className="text-amber-300 ml-0.5">*</sup>}
                          </span>
                        </span>
                      </td>
                      <td className="px-1.5">{r.played}</td>
                      <td className="px-1.5">{r.won}</td>
                      {!cricket && <td className="px-1.5">{r.tied}</td>}
                      <td className="px-1.5">{r.lost}</td>
                      {cricket && <td className="px-1.5 hidden sm:table-cell">{r.tied}</td>}
                      <td className="px-1.5 hidden sm:table-cell">{r.no_result}</td>
                      {cricket ? (
                        <td className="px-1.5">{formatNrr(r.net_run_rate)}</td>
                      ) : (
                        <>
                          <td className="px-1.5 hidden sm:table-cell">{r.scored}</td>
                          <td className="px-1.5 hidden sm:table-cell">{r.conceded}</td>
                          <td className="px-1.5">{r.goal_difference > 0 ? `+${r.goal_difference}` : r.goal_difference}</td>
                        </>
                      )}
                      <td className="px-1.5 font-bold text-zinc-100">{r.points}</td>
                      <td className="px-1 hidden md:table-cell">
                        <span className="flex gap-0.5">
                          {r.form.map((f, i) => (
                            <span key={i} className={`w-5 h-5 grid place-items-center rounded text-[10px] font-bold ${FORM_STYLE[f]}`}>
                              {f}
                            </span>
                          ))}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {notes.length > 0 && (
              <ul className="text-[11px] text-zinc-500 space-y-0.5">
                {notes.map((r) => (
                  <li key={r.team_id}>
                    <span className="text-amber-300">*</span> {r.team_name}: {r.note?.toLowerCase()}
                  </li>
                ))}
              </ul>
            )}
            <p className="text-[11px] text-zinc-500">
              {cricket
                ? "Win 2, tie 1, no result 1. Level teams: wins, net run rate, head-to-head, wickets taken, then a draw of lots."
                : "Win 3, draw 1, no result 1. Level teams: goal difference, goals scored, head-to-head, then a draw of lots."}
            </p>
          </Card>
        );
      })}
    </div>
  );
};
