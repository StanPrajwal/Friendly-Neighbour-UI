"use client";

import React from "react";
import { FootballEvent, FootballLiveScore } from "@/types";
import {
  Trophy,
  ArrowRightLeft,
  Square,
  Clock,
  Flag,
  RotateCcw,
  Target,
  CheckCircle2,
  XCircle,
} from "lucide-react";

interface FootballTimelineProps {
  score: FootballLiveScore;
}

export function FootballTimeline({ score }: FootballTimelineProps) {
  const events = score.recent_events;

  const renderEventIcon = (event: FootballEvent) => {
    switch (event.event_type) {
      case "GOAL":
        return <Target className="w-4 h-4 text-emerald-400" />;
      case "OWN_GOAL":
        return <ArrowRightLeft className="w-4 h-4 text-amber-400" />;
      case "YELLOW_CARD":
        return (
          <div className="w-3.5 h-4.5 bg-amber-400 rounded-xs border border-amber-500 shadow-xs inline-block" />
        );
      case "RED_CARD":
        return (
          <div className="w-3.5 h-4.5 bg-rose-600 rounded-xs border border-rose-700 shadow-xs inline-block" />
        );
      case "SUBSTITUTION":
        return <ArrowRightLeft className="w-4 h-4 text-emerald-400" />;
      case "PENALTY_SHOOTOUT_KICK":
        return event.shootout_scored ? (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" /> PK Goal
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-400">
            <XCircle className="w-3.5 h-3.5" /> Missed PK
          </span>
        );
      case "PERIOD_TRANSITION":
        return <Clock className="w-3.5 h-3.5 text-blue-400" />;
      default:
        return <Flag className="w-3.5 h-3.5 text-zinc-400" />;
    }
  };

  const getEventTitle = (event: FootballEvent) => {
    switch (event.event_type) {
      case "GOAL":
        return "Goal!";
      case "OWN_GOAL":
        return "Own Goal";
      case "YELLOW_CARD":
        return "Yellow Card";
      case "RED_CARD":
        return "Red Card";
      case "SUBSTITUTION":
        return "Substitution";
      case "PENALTY_SHOOTOUT_KICK":
        return event.shootout_scored ? "Shootout Scored" : "Shootout Missed";
      case "PERIOD_TRANSITION":
        return event.notes || "Match Period Transition";
      default:
        return event.event_type;
    }
  };

  if (!events || events.length === 0) {
    return (
      <div className="p-8 text-center rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
        <Clock className="w-8 h-8 text-zinc-600 mx-auto" />
        <h4 className="text-sm font-semibold text-zinc-300">No match events yet</h4>
        <p className="text-xs text-zinc-500">
          Match actions, goals, cards, and substitutions will stream here in real-time.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-wider flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-400" /> Match Timeline & Feed
        </h3>
        <span className="text-xs text-zinc-500">{events.length} Recorded Actions</span>
      </div>

      <div className="rounded-2xl bg-zinc-950 border border-zinc-800 divide-y divide-zinc-800/80 overflow-hidden shadow-lg">
        {events.map((event) => {
          const isTeamA = event.team_side === "TEAM_A";
          const isTeamB = event.team_side === "TEAM_B";

          return (
            <div
              key={event.id}
              className={`p-3.5 flex items-center justify-between gap-4 transition-colors hover:bg-zinc-900/40 ${
                event.event_type === "GOAL"
                  ? "bg-emerald-500/5"
                  : event.event_type === "RED_CARD"
                  ? "bg-rose-500/5"
                  : ""
              }`}
            >
              {/* Left Side: Minute & Icon */}
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-700/80 text-xs font-mono font-bold text-zinc-200 min-w-11 text-center">
                  {event.display_minute}
                </span>

                <div className="w-7 h-7 rounded-lg bg-zinc-900/80 border border-zinc-800 flex items-center justify-center">
                  {renderEventIcon(event)}
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-zinc-100">
                      {getEventTitle(event)}
                    </span>
                    {event.team_side && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.2 rounded-sm ${
                          isTeamA
                            ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            : "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                        }`}
                      >
                        {isTeamA ? score.team_a_name : score.team_b_name}
                      </span>
                    )}
                  </div>

                  {/* Player details */}
                  <div className="text-xs text-zinc-400">
                    {event.player_name && <span>{event.player_name}</span>}
                    {event.secondary_player_name && (
                      <span className="text-zinc-500">
                        {" "}
                        (Sub In: {event.secondary_player_name})
                      </span>
                    )}
                    {event.notes && (
                      <span className="text-zinc-500 italic">
                        {event.player_name ? ` • ${event.notes}` : event.notes}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Event sequence badge */}
              <span className="text-[10px] text-zinc-600 font-mono">
                #{event.sequence_number}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
