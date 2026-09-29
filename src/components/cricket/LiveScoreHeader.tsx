"use client";

import React from "react";
import { CricketLiveScore } from "@/types";
import { Radio, Trophy } from "lucide-react";

interface LiveScoreHeaderProps {
  score: CricketLiveScore;
  isConnected: boolean;
}

export function LiveScoreHeader({ score, isConnected }: LiveScoreHeaderProps) {
  const getBadgeClass = (label: string, isWicket: boolean, isExtra: boolean) => {
    if (isWicket) {
      return "bg-rose-600 text-white font-black border-rose-500 shadow-xs";
    }
    if (label === "6") {
      return "bg-purple-600 text-white font-black border-purple-500 shadow-xs";
    }
    if (label === "4") {
      return "bg-emerald-600 text-white font-black border-emerald-500 shadow-xs";
    }
    if (isExtra) {
      return "bg-amber-500 text-black font-bold border-amber-400";
    }
    if (label === "0") {
      return "bg-zinc-800 text-zinc-400 border-zinc-700";
    }
    return "bg-zinc-800 text-zinc-100 font-semibold border-zinc-700";
  };

  return (
    <div className="rounded-3xl bg-zinc-950 border border-zinc-800 p-5 space-y-4 shadow-xl">
      {/* Top Meta Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {score.is_match_completed ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
              <Trophy className="w-3.5 h-3.5" /> Match Completed
            </span>
          ) : score.is_innings_completed ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30">
              Innings Break
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> LIVE
            </span>
          )}

          <span className="text-xs text-zinc-400 font-semibold">
            Innings {score.innings_number} of {score.max_overs} ov
          </span>
        </div>

        {/* Real-time WS status */}
        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
          <Radio className={`w-3.5 h-3.5 ${isConnected ? "text-emerald-400 animate-pulse" : "text-zinc-600"}`} />
          <span>{isConnected ? "Real-time Live" : "Syncing..."}</span>
        </div>
      </div>

      {/* Main Scoreboard Broadcast Display */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 py-2 border-y border-zinc-800/80">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            {score.batting_team_name || "Batting Side"}
          </span>
          <div className="flex items-baseline gap-3 mt-0.5">
            <span className="text-4xl sm:text-5xl font-black text-zinc-50 tracking-tight">
              {score.total_runs}
              <span className="text-zinc-500 text-3xl font-light">/{score.total_wickets}</span>
            </span>
            <span className="text-lg sm:text-xl font-bold text-zinc-400">
              ({score.overs_completed} / {score.max_overs} ov)
            </span>
          </div>
        </div>

        {/* Rates & Targets */}
        <div className="flex items-center gap-4 text-xs font-medium">
          <div className="bg-zinc-900 px-3 py-2 rounded-xl border border-zinc-800">
            <p className="text-[10px] text-zinc-400 uppercase font-semibold">Current RR</p>
            <p className="text-sm font-black text-zinc-200 mt-0.5">{score.current_run_rate}</p>
          </div>

          {score.target_runs && (
            <>
              <div className="bg-zinc-900 px-3 py-2 rounded-xl border border-zinc-800">
                <p className="text-[10px] text-zinc-400 uppercase font-semibold">Target</p>
                <p className="text-sm font-black text-amber-400 mt-0.5">{score.target_runs}</p>
              </div>

              {score.required_run_rate !== null && score.required_run_rate !== undefined && (
                <div className="bg-zinc-900 px-3 py-2 rounded-xl border border-zinc-800">
                  <p className="text-[10px] text-zinc-400 uppercase font-semibold">Req RR</p>
                  <p className="text-sm font-black text-rose-400 mt-0.5">{score.required_run_rate}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Match Result Banner (if complete) */}
      {score.match_result && (
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/80 to-teal-950/80 border border-emerald-500/40 text-center">
          <p className="text-sm font-black text-emerald-300 flex items-center justify-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            {score.match_result}
          </p>
        </div>
      )}

      {/* Recent Balls Delivery Ticker */}
      <div className="space-y-1.5 pt-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
          Recent Deliveries
        </span>
        <div className="flex items-center gap-2 overflow-x-auto py-1">
          {score.recent_deliveries.length === 0 ? (
            <span className="text-xs text-zinc-600 italic">Awaiting first delivery...</span>
          ) : (
            score.recent_deliveries.map((del) => (
              <div
                key={`${del.sequence}-${del.over}-${del.ball}`}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs border shrink-0 transition-transform ${getBadgeClass(
                  del.label,
                  del.is_wicket,
                  del.is_extra
                )}`}
                title={`Over ${del.over}.${del.ball}`}
              >
                {del.label}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
