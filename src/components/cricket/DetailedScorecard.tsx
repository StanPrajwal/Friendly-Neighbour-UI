"use client";

import React, { useEffect, useState } from "react";
import { CricketFullScorecard } from "@/types";
import { api } from "@/lib/api";
import { Loader2, RefreshCw } from "lucide-react";

interface DetailedScorecardProps {
  matchId: string;
}

export function DetailedScorecard({ matchId }: DetailedScorecardProps) {
  const [scorecard, setScorecard] = useState<CricketFullScorecard | null>(null);
  const [loading, setLoading] = useState(true);

  const loadScorecard = async () => {
    try {
      setLoading(true);
      const data = await api.getCricketScorecard(matchId);
      setScorecard(data);
    } catch (err) {
      console.error("Failed to load scorecard", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadScorecard();
  }, [matchId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8 text-zinc-500 gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
        <span className="text-xs">Loading detailed scorecard...</span>
      </div>
    );
  }

  if (!scorecard || scorecard.innings.length === 0) {
    return (
      <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-8 text-center text-xs text-zinc-500">
        Scorecard not yet initialized. Start the match to begin recording.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
          Full Match Scorecard
        </h3>
        <button
          onClick={loadScorecard}
          className="text-xs text-zinc-400 hover:text-white flex items-center gap-1"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {scorecard.innings.map((inn) => (
        <div
          key={inn.innings_number}
          className="rounded-3xl bg-zinc-950 border border-zinc-800 overflow-hidden space-y-4 p-5 shadow-lg"
        >
          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
            <div>
              <h4 className="font-bold text-sm text-emerald-400">
                Innings {inn.innings_number}: {inn.batting_team_name || "Batting Team"}
              </h4>
              <p className="text-xs text-zinc-400 mt-0.5">
                vs {inn.bowling_team_name || "Bowling Team"}
              </p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-zinc-50">
                {inn.total_runs}/{inn.total_wickets}
              </span>
              <p className="text-xs text-zinc-400">({inn.overs} overs)</p>
            </div>
          </div>

          {/* Batting Table */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase text-zinc-500 tracking-wider">
              Batting
            </span>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[10px] uppercase text-zinc-500 border-b border-zinc-800">
                    <th className="pb-1.5 px-3">Batter</th>
                    <th className="pb-1.5 px-2">Dismissal</th>
                    <th className="pb-1.5 px-2 text-right">R</th>
                    <th className="pb-1.5 px-2 text-right">B</th>
                    <th className="pb-1.5 px-2 text-right">4s</th>
                    <th className="pb-1.5 px-2 text-right">6s</th>
                    <th className="pb-1.5 px-3 text-right">SR</th>
                  </tr>
                </thead>
                <tbody>
                  {inn.batting.map((b) => (
                    <tr key={b.user_id} className="border-b border-zinc-800/40">
                      <td className="py-2 px-3 font-semibold text-zinc-200">{b.name}</td>
                      <td className="py-2 px-2 text-[11px] text-zinc-400 italic">
                        {b.dismissal}
                      </td>
                      <td className="py-2 px-2 text-right font-black text-zinc-100">{b.runs}</td>
                      <td className="py-2 px-2 text-right text-zinc-400">{b.balls}</td>
                      <td className="py-2 px-2 text-right text-zinc-400">{b.fours}</td>
                      <td className="py-2 px-2 text-right text-zinc-400">{b.sixes}</td>
                      <td className="py-2 px-3 text-right text-emerald-400 font-medium">
                        {b.strike_rate}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Extras Bar */}
          <div className="flex items-center justify-between text-xs py-2 px-3 rounded-xl bg-zinc-900 border border-zinc-800/80 text-zinc-400">
            <span>
              Extras: <strong>{inn.extras.total}</strong>
            </span>
            <span className="text-[11px] text-zinc-500">
              (b {inn.extras.byes}, lb {inn.extras.leg_byes}, w {inn.extras.wides}, nb{" "}
              {inn.extras.no_balls})
            </span>
          </div>

          {/* Bowling Table */}
          <div className="space-y-1.5 pt-2">
            <span className="text-[10px] font-bold uppercase text-zinc-500 tracking-wider">
              Bowling
            </span>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[10px] uppercase text-zinc-500 border-b border-zinc-800">
                    <th className="pb-1.5 px-3">Bowler</th>
                    <th className="pb-1.5 px-2 text-right">O</th>
                    <th className="pb-1.5 px-2 text-right">M</th>
                    <th className="pb-1.5 px-2 text-right">R</th>
                    <th className="pb-1.5 px-2 text-right">W</th>
                    <th className="pb-1.5 px-2 text-right">Wd</th>
                    <th className="pb-1.5 px-2 text-right">Nb</th>
                    <th className="pb-1.5 px-3 text-right">Econ</th>
                  </tr>
                </thead>
                <tbody>
                  {inn.bowling.map((bw) => (
                    <tr key={bw.user_id} className="border-b border-zinc-800/40">
                      <td className="py-2 px-3 font-semibold text-zinc-200">{bw.name}</td>
                      <td className="py-2 px-2 text-right font-medium text-zinc-300">{bw.overs}</td>
                      <td className="py-2 px-2 text-right text-zinc-400">{bw.maidens}</td>
                      <td className="py-2 px-2 text-right font-bold text-zinc-200">{bw.runs}</td>
                      <td className="py-2 px-2 text-right font-black text-rose-400">{bw.wickets}</td>
                      <td className="py-2 px-2 text-right text-zinc-400">{bw.wides}</td>
                      <td className="py-2 px-2 text-right text-zinc-400">{bw.no_balls}</td>
                      <td className="py-2 px-3 text-right text-emerald-400 font-medium">
                        {bw.economy}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
