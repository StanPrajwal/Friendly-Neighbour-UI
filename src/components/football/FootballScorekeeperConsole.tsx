"use client";

import React, { useState } from "react";
import {
  FootballLiveScore,
  FootballTeamSide,
  MatchParticipant,
  FootballEventType,
} from "@/types";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import {
  Play,
  Pause,
  RotateCcw,
  ArrowRightLeft,
  Square,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Sliders,
  Target,
  X,
} from "lucide-react";

interface FootballScorekeeperConsoleProps {
  matchId: string;
  liveScore: FootballLiveScore;
  participants: MatchParticipant[];
  onScoreUpdated: (updated: FootballLiveScore) => void;
}

export function FootballScorekeeperConsole({
  matchId,
  liveScore,
  participants,
  onScoreUpdated,
}: FootballScorekeeperConsoleProps) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Active Modals / Drawers
  const [activeModal, setActiveModal] = useState<
    "GOAL" | "OWN_GOAL" | "CARD" | "SUB" | "TIME_ADJUST" | null
  >(null);

  // Modal form states
  const [selectedTeam, setSelectedTeam] = useState<FootballTeamSide>("TEAM_A");
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>("");
  const [selectedSubInId, setSelectedSubInId] = useState<string>("");
  const [selectedAssistId, setSelectedAssistId] = useState<string>("");
  const [cardType, setCardType] = useState<"YELLOW_CARD" | "RED_CARD">("YELLOW_CARD");
  const [eventNotes, setEventNotes] = useState<string>("");
  const [adjustMinute, setAdjustMinute] = useState<number>(liveScore.clock.current_minute);
  const [stoppageMinute, setStoppageMinute] = useState<number>(
    liveScore.clock.stoppage_time_minutes
  );

  const clock = liveScore.clock;
  const isMatchFinished =
    liveScore.is_match_completed || clock.period === "FULL_TIME";
  const isShootout = clock.period === "PENALTY_SHOOTOUT";

  // Clock Actions
  const handleClockAction = async (action: string) => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const payload: any = { action };
      if (action === "ADJUST_TIME") {
        payload.adjust_minute = Number(adjustMinute);
        payload.stoppage_time_minutes = Number(stoppageMinute);
      }
      const updated = await api.sendFootballClockAction(matchId, payload);
      onScoreUpdated(updated);
      setActiveModal(null);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to update match clock");
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Football Event
  const handleSubmitEvent = async (type: FootballEventType, extra: any = {}) => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const payload: any = {
        event_type: type,
        team_side: selectedTeam,
        player_id: selectedPlayerId || undefined,
        notes: eventNotes || undefined,
        ...extra,
      };

      const updated = await api.recordFootballEvent(matchId, payload);
      onScoreUpdated(updated);
      setActiveModal(null);
      resetModalState();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to record event");
    } finally {
      setSubmitting(false);
    }
  };

  // Undo Last Event
  const handleUndo = async () => {
    if (!confirm("Undo the last recorded match action?")) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const updated = await api.undoFootballEvent(matchId);
      onScoreUpdated(updated);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to undo action");
    } finally {
      setSubmitting(false);
    }
  };

  const resetModalState = () => {
    setSelectedPlayerId("");
    setSelectedSubInId("");
    setSelectedAssistId("");
    setEventNotes("");
  };

  return (
    <div className="rounded-3xl bg-zinc-950 border border-zinc-800 p-5 space-y-4 shadow-xl">
      {/* Console Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-wider flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-400" /> Scorekeeper & Clock Console
        </h3>

        {/* Undo button */}
        <button
          type="button"
          onClick={handleUndo}
          disabled={submitting || isMatchFinished || liveScore.recent_events.length === 0}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800 disabled:opacity-40 transition-colors"
        >
          <RotateCcw className="w-3 h-3 text-amber-400" /> Undo Action
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs font-semibold text-rose-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
        </div>
      )}

      {/* Clock Management Controls */}
      <div className="p-3 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-400 font-medium">Clock Control:</span>

          {/* Start / Resume */}
          {clock.period === "PRE_MATCH" ? (
            <Button
              size="sm"
              onClick={() => handleClockAction("START")}
              disabled={submitting}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-8 text-xs gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Kick Off
            </Button>
          ) : clock.status === "RUNNING" ? (
            <Button
              size="sm"
              onClick={() => handleClockAction("PAUSE")}
              disabled={submitting}
              className="bg-amber-600 hover:bg-amber-500 text-white font-bold h-8 text-xs gap-1.5"
            >
              <Pause className="w-3.5 h-3.5 fill-current" /> Pause Clock
            </Button>
          ) : clock.status === "PAUSED" ? (
            <Button
              size="sm"
              onClick={() => handleClockAction("RESUME")}
              disabled={submitting}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-8 text-xs gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Resume Clock
            </Button>
          ) : null}

          {/* Period Transitions */}
          {clock.period === "FIRST_HALF" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleClockAction("END_PERIOD")}
              disabled={submitting}
              className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10 h-8 text-xs"
            >
              Half Time (HT)
            </Button>
          )}

          {clock.period === "HALF_TIME" && (
            <Button
              size="sm"
              onClick={() => handleClockAction("START_NEXT_PERIOD")}
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold h-8 text-xs gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Start 2nd Half
            </Button>
          )}

          {(clock.period === "SECOND_HALF" ||
            clock.period === "EXTRA_TIME_2" ||
            clock.period === "PENALTY_SHOOTOUT") && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleClockAction("FULL_TIME")}
              disabled={submitting}
              className="border-rose-500/30 text-rose-400 hover:bg-rose-500/10 h-8 text-xs"
            >
              Conclude Full Time
            </Button>
          )}
        </div>

        {/* Time adjustment button */}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setActiveModal("TIME_ADJUST")}
          disabled={submitting || isMatchFinished}
          className="text-zinc-400 hover:text-zinc-200 h-8 text-xs gap-1.5"
        >
          <Sliders className="w-3.5 h-3.5" /> Adjust Time / Stoppage
        </Button>
      </div>

      {/* Primary Action Buttons */}
      {!isMatchFinished && !isShootout && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {/* Goal */}
          <Button
            type="button"
            onClick={() => setActiveModal("GOAL")}
            disabled={submitting}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 text-sm flex items-center justify-center gap-1.5 rounded-2xl shadow-md"
          >
            <Target className="w-4 h-4" /> Goal
          </Button>

          {/* Own Goal */}
          <Button
            type="button"
            onClick={() => setActiveModal("OWN_GOAL")}
            disabled={submitting}
            className="bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 text-sm flex items-center justify-center gap-1.5 rounded-2xl shadow-md"
          >
            <ArrowRightLeft className="w-4 h-4" /> Own Goal
          </Button>

          {/* Cards */}
          <Button
            type="button"
            onClick={() => setActiveModal("CARD")}
            disabled={submitting}
            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-bold py-3 text-sm flex items-center justify-center gap-1.5 rounded-2xl border border-zinc-700"
          >
            <div className="w-2.5 h-3.5 bg-amber-400 rounded-xs" />
            <div className="w-2.5 h-3.5 bg-rose-600 rounded-xs" />
            Cards
          </Button>

          {/* Substitution */}
          <Button
            type="button"
            onClick={() => setActiveModal("SUB")}
            disabled={submitting}
            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-bold py-3 text-sm flex items-center justify-center gap-1.5 rounded-2xl border border-zinc-700"
          >
            <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
            Sub
          </Button>

          {/* Full Time quick button */}
          <Button
            type="button"
            onClick={() => handleClockAction("FULL_TIME")}
            disabled={submitting}
            variant="outline"
            className="border-zinc-800 text-zinc-400 hover:text-rose-400 hover:border-rose-500/30 py-3 text-xs rounded-2xl col-span-2 sm:col-span-1"
          >
            End Match
          </Button>
        </div>
      )}

      {/* Shootout Kick Controls if in shootout */}
      {isShootout && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              Penalty Shootout Kicks
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedTeam("TEAM_A")}
                className={`px-3 py-1 rounded-lg text-xs font-bold ${
                  selectedTeam === "TEAM_A"
                    ? "bg-blue-600 text-white"
                    : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {liveScore.team_a_name}
              </button>
              <button
                type="button"
                onClick={() => setSelectedTeam("TEAM_B")}
                className={`px-3 py-1 rounded-lg text-xs font-bold ${
                  selectedTeam === "TEAM_B"
                    ? "bg-purple-600 text-white"
                    : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {liveScore.team_b_name}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button
              type="button"
              onClick={() =>
                handleSubmitEvent("PENALTY_SHOOTOUT_KICK", {
                  is_shootout: true,
                  shootout_scored: true,
                })
              }
              disabled={submitting}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-11 text-xs gap-2"
            >
              <CheckCircle className="w-4 h-4" /> KICK SCORED (GOAL)
            </Button>
            <Button
              type="button"
              onClick={() =>
                handleSubmitEvent("PENALTY_SHOOTOUT_KICK", {
                  is_shootout: true,
                  shootout_scored: false,
                })
              }
              disabled={submitting}
              className="bg-rose-600 hover:bg-rose-500 text-white font-bold h-11 text-xs gap-2"
            >
              <XCircle className="w-4 h-4" /> KICK MISSED / SAVED
            </Button>
          </div>
        </div>
      )}

      {/* --- Action Dialog: Goal --- */}
      {activeModal === "GOAL" && (
        <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-zinc-100 uppercase tracking-wider flex items-center gap-1.5">
              <Target className="w-4 h-4 text-emerald-400" /> Record Goal
            </h4>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="text-xs text-zinc-400 hover:text-white"
            >
              <span className="flex items-center gap-1"><X className="w-3.5 h-3.5" /> Cancel</span>
            </button>
          </div>

          <div className="space-y-3">
            {/* Team Selector */}
            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Scoring Team
              </label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => setSelectedTeam("TEAM_A")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold text-center border ${
                    selectedTeam === "TEAM_A"
                      ? "bg-blue-600/20 text-blue-300 border-blue-500/50"
                      : "bg-zinc-950 text-zinc-400 border-zinc-800"
                  }`}
                >
                  {liveScore.team_a_name}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTeam("TEAM_B")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold text-center border ${
                    selectedTeam === "TEAM_B"
                      ? "bg-purple-600/20 text-purple-300 border-purple-500/50"
                      : "bg-zinc-950 text-zinc-400 border-zinc-800"
                  }`}
                >
                  {liveScore.team_b_name}
                </button>
              </div>
            </div>

            {/* Scorer selection */}
            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Goal Scorer (Optional)
              </label>
              <select
                value={selectedPlayerId}
                onChange={(e) => setSelectedPlayerId(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
              >
                <option value="">Select Scorer...</option>
                {participants.map((p) => (
                  <option key={p.user_id} value={p.user_id}>
                    {p.user?.full_name || p.user_id}
                  </option>
                ))}
              </select>
            </div>

            {/* Assist selection: feeds players' assist stats */}
            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Assist By (Optional)
              </label>
              <select
                value={selectedAssistId}
                onChange={(e) => setSelectedAssistId(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
              >
                <option value="">No assist</option>
                {participants
                  .filter((p) => p.user_id !== selectedPlayerId)
                  .map((p) => (
                    <option key={p.user_id} value={p.user_id}>
                      {p.user?.full_name || p.user_id}
                    </option>
                  ))}
              </select>
            </div>

            {/* Note */}
            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Note / Description (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Header, Penalty, Free Kick"
                value={eventNotes}
                onChange={(e) => setEventNotes(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <Button
              type="button"
              onClick={() =>
                handleSubmitEvent("GOAL", { secondary_player_id: selectedAssistId || undefined })
              }
              disabled={submitting}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-10 text-xs mt-2"
            >
              Confirm Goal
            </Button>
          </div>
        </div>
      )}

      {/* --- Action Dialog: Own Goal --- */}
      {activeModal === "OWN_GOAL" && (
        <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-zinc-100 uppercase tracking-wider flex items-center gap-1.5">
              <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400" /> Record Own Goal
            </h4>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="text-xs text-zinc-400 hover:text-white"
            >
              <span className="flex items-center gap-1"><X className="w-3.5 h-3.5" /> Cancel</span>
            </button>
          </div>

          <p className="text-[11px] text-zinc-400">
            Select the team that conceded the own goal. The goal will automatically be awarded to the opposing side.
          </p>

          <div className="space-y-3">
            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Conceding Team (Scored into Own Net)
              </label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => setSelectedTeam("TEAM_A")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold text-center border ${
                    selectedTeam === "TEAM_A"
                      ? "bg-amber-600/20 text-amber-300 border-amber-500/50"
                      : "bg-zinc-950 text-zinc-400 border-zinc-800"
                  }`}
                >
                  {liveScore.team_a_name} (Conceded)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTeam("TEAM_B")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold text-center border ${
                    selectedTeam === "TEAM_B"
                      ? "bg-amber-600/20 text-amber-300 border-amber-500/50"
                      : "bg-zinc-950 text-zinc-400 border-zinc-800"
                  }`}
                >
                  {liveScore.team_b_name} (Conceded)
                </button>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Player (Optional)
              </label>
              <select
                value={selectedPlayerId}
                onChange={(e) => setSelectedPlayerId(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
              >
                <option value="">Select Conceding Player...</option>
                {participants.map((p) => (
                  <option key={p.user_id} value={p.user_id}>
                    {p.user?.full_name || p.user_id}
                  </option>
                ))}
              </select>
            </div>

            <Button
              type="button"
              onClick={() => handleSubmitEvent("OWN_GOAL")}
              disabled={submitting}
              className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold h-10 text-xs mt-2"
            >
              Confirm Own Goal
            </Button>
          </div>
        </div>
      )}

      {/* --- Action Dialog: Card --- */}
      {activeModal === "CARD" && (
        <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-zinc-100 uppercase tracking-wider flex items-center gap-1.5">
              <Square className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> Issue Card
            </h4>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="text-xs text-zinc-400 hover:text-white"
            >
              <span className="flex items-center gap-1"><X className="w-3.5 h-3.5" /> Cancel</span>
            </button>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCardType("YELLOW_CARD")}
                className={`py-2 px-3 rounded-xl text-xs font-bold text-center border flex items-center justify-center gap-2 ${
                  cardType === "YELLOW_CARD"
                    ? "bg-amber-500/20 text-amber-300 border-amber-500"
                    : "bg-zinc-950 text-zinc-400 border-zinc-800"
                }`}
              >
                <div className="w-3 h-4 bg-amber-400 rounded-xs" /> Yellow Card
              </button>
              <button
                type="button"
                onClick={() => setCardType("RED_CARD")}
                className={`py-2 px-3 rounded-xl text-xs font-bold text-center border flex items-center justify-center gap-2 ${
                  cardType === "RED_CARD"
                    ? "bg-rose-500/20 text-rose-300 border-rose-500"
                    : "bg-zinc-950 text-zinc-400 border-zinc-800"
                }`}
              >
                <div className="w-3 h-4 bg-rose-600 rounded-xs" /> Red Card
              </button>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Player
              </label>
              <select
                value={selectedPlayerId}
                onChange={(e) => setSelectedPlayerId(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
              >
                <option value="">Select Player...</option>
                {participants.map((p) => (
                  <option key={p.user_id} value={p.user_id}>
                    {p.user?.full_name || p.user_id}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Reason / Note (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Late challenge, dissent"
                value={eventNotes}
                onChange={(e) => setEventNotes(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <Button
              type="button"
              onClick={() => handleSubmitEvent(cardType)}
              disabled={submitting}
              className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-bold h-10 text-xs mt-2 border border-zinc-700"
            >
              Issue {cardType === "YELLOW_CARD" ? "Yellow Card" : "Red Card"}
            </Button>
          </div>
        </div>
      )}

      {/* --- Action Dialog: Substitution --- */}
      {activeModal === "SUB" && (
        <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-zinc-100 uppercase tracking-wider flex items-center gap-1.5">
              <ArrowRightLeft className="w-4 h-4 text-emerald-400" /> Record Substitution
            </h4>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="text-xs text-zinc-400 hover:text-white"
            >
              <span className="flex items-center gap-1"><X className="w-3.5 h-3.5" /> Cancel</span>
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Team
              </label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => setSelectedTeam("TEAM_A")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold text-center border ${
                    selectedTeam === "TEAM_A"
                      ? "bg-blue-600/20 text-blue-300 border-blue-500/50"
                      : "bg-zinc-950 text-zinc-400 border-zinc-800"
                  }`}
                >
                  {liveScore.team_a_name}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTeam("TEAM_B")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold text-center border ${
                    selectedTeam === "TEAM_B"
                      ? "bg-purple-600/20 text-purple-300 border-purple-500/50"
                      : "bg-zinc-950 text-zinc-400 border-zinc-800"
                  }`}
                >
                  {liveScore.team_b_name}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-rose-400 uppercase">
                  Player Out
                </label>
                <select
                  value={selectedPlayerId}
                  onChange={(e) => setSelectedPlayerId(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none"
                >
                  <option value="">Select Player Off...</option>
                  {participants.map((p) => (
                    <option key={p.user_id} value={p.user_id}>
                      {p.user?.full_name || p.user_id}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-emerald-400 uppercase">
                  Player In
                </label>
                <select
                  value={selectedSubInId}
                  onChange={(e) => setSelectedSubInId(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none"
                >
                  <option value="">Select Player On...</option>
                  {participants.map((p) => (
                    <option key={p.user_id} value={p.user_id}>
                      {p.user?.full_name || p.user_id}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Button
              type="button"
              onClick={() =>
                handleSubmitEvent("SUBSTITUTION", {
                  secondary_player_id: selectedSubInId || undefined,
                })
              }
              disabled={submitting}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-10 text-xs mt-2"
            >
              Confirm Substitution
            </Button>
          </div>
        </div>
      )}

      {/* --- Action Dialog: Time Adjust --- */}
      {activeModal === "TIME_ADJUST" && (
        <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-zinc-100 uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-emerald-400" /> Time Correction & Stoppage
            </h4>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="text-xs text-zinc-400 hover:text-white"
            >
              <span className="flex items-center gap-1"><X className="w-3.5 h-3.5" /> Cancel</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Set Current Minute (0-150)
              </label>
              <input
                type="number"
                min="0"
                max="150"
                value={adjustMinute}
                onChange={(e) => setAdjustMinute(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Stoppage Time (Minutes)
              </label>
              <input
                type="number"
                min="0"
                max="15"
                value={stoppageMinute}
                onChange={(e) => setStoppageMinute(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 focus:outline-none"
              />
            </div>
          </div>

          <Button
            type="button"
            onClick={() => handleClockAction("ADJUST_TIME")}
            disabled={submitting}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold h-10 text-xs"
          >
            Apply Time Adjustment
          </Button>
        </div>
      )}
    </div>
  );
}
