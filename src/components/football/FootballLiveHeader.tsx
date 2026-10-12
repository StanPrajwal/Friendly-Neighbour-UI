"use client";

import React from "react";
import { FootballLiveScore, MatchPeriod } from "@/types";
import { Radio, Trophy, Timer, ShieldAlert } from "lucide-react";

interface FootballLiveHeaderProps {
  score: FootballLiveScore;
  isConnected: boolean;
}

export function FootballLiveHeader({ score, isConnected }: FootballLiveHeaderProps) {
  const getPeriodLabel = (period: MatchPeriod) => {
    switch (period) {
      case "PRE_MATCH":
        return "Pre-Match";
      case "FIRST_HALF":
        return "1st Half";
      case "HALF_TIME":
        return "Half Time (HT)";
      case "SECOND_HALF":
        return "2nd Half";
      case "EXTRA_TIME_1":
        return "Extra Time - 1st Half";
      case "EXTRA_TIME_BREAK":
        return "ET Break";
      case "EXTRA_TIME_2":
        return "Extra Time - 2nd Half";
      case "PENALTY_SHOOTOUT":
        return "Penalty Shootout";
      case "FULL_TIME":
        return "Full Time (FT)";
      default:
        return period;
    }
  };

  const isLive = score.clock.is_running;
  const isBreak =
    score.clock.period === "HALF_TIME" || score.clock.period === "EXTRA_TIME_BREAK";
  const isFinished = score.is_match_completed || score.clock.period === "FULL_TIME";

  return (
    <div className="rounded-3xl bg-zinc-950 border border-zinc-800 p-5 space-y-4 shadow-xl">
      {/* Top Meta Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isFinished ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
              <Trophy className="w-3.5 h-3.5" /> Full Time
            </span>
          ) : isBreak ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30">
              {getPeriodLabel(score.clock.period)}
            </span>
          ) : isLive ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> LIVE
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-zinc-800 text-zinc-300 border border-zinc-700">
              {score.clock.status === "PAUSED" ? "Paused" : "Not Started"}
            </span>
          )}

          <span className="text-xs text-zinc-400 font-semibold">
            {getPeriodLabel(score.clock.period)}
          </span>
        </div>

        {/* Real-time WS status */}
        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
          <Radio
            className={`w-3.5 h-3.5 ${
              isConnected ? "text-emerald-400 animate-pulse" : "text-zinc-600"
            }`}
          />
          <span>{isConnected ? "Real-time Live" : "Syncing..."}</span>
        </div>
      </div>

      {/* Main Scoreboard Display */}
      <div className="grid grid-cols-1 sm:grid-cols-7 items-center gap-4 py-4 border-y border-zinc-800/80">
        {/* Team A */}
        <div className="sm:col-span-3 text-center sm:text-right space-y-1">
          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
            Home Side
          </div>
          <div className="text-xl sm:text-2xl font-black text-zinc-100 truncate">
            {score.team_a_name || "Team A"}
          </div>
        </div>

        {/* Center Score & Authoritative Clock */}
        <div className="sm:col-span-1 flex flex-col items-center justify-center space-y-2">
          <div className="flex items-center gap-3">
            <span className="text-4xl sm:text-5xl font-black text-zinc-50 tracking-tight">
              {score.team_a_score}
            </span>
            <span className="text-2xl font-light text-zinc-600">-</span>
            <span className="text-4xl sm:text-5xl font-black text-zinc-50 tracking-tight">
              {score.team_b_score}
            </span>
          </div>

          {/* Clock Timer Display */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-700/80 text-xs font-mono font-bold text-zinc-200">
            <Timer className={`w-3.5 h-3.5 ${isLive ? "text-emerald-400 animate-spin" : "text-zinc-500"}`} />
            <span>{score.clock.display_time}</span>
            {score.clock.stoppage_time_minutes > 0 && (
              <span className="text-amber-400 font-semibold">
                +{score.clock.stoppage_time_minutes}&apos;
              </span>
            )}
          </div>

          {/* Penalty Shootout score if active */}
          {(score.team_a_shootout_score > 0 ||
            score.team_b_shootout_score > 0 ||
            score.clock.period === "PENALTY_SHOOTOUT") && (
            <div className="text-xs font-bold text-amber-400">
              Penalties: {score.team_a_shootout_score} - {score.team_b_shootout_score}
            </div>
          )}
        </div>

        {/* Team B */}
        <div className="sm:col-span-3 text-center sm:text-left space-y-1">
          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
            Away Side
          </div>
          <div className="text-xl sm:text-2xl font-black text-zinc-100 truncate">
            {score.team_b_name || "Team B"}
          </div>
        </div>
      </div>

      {/* Match Result Banner if Completed */}
      {score.final_result && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-center">
          <p className="text-xs sm:text-sm font-bold text-amber-300 inline-flex items-center justify-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-400" /> {score.final_result}
          </p>
        </div>
      )}
    </div>
  );
}
