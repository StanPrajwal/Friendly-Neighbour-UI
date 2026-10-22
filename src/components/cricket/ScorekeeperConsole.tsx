"use client";

import React, { useState } from "react";
import { CricketBallEventCreate, CricketLiveScore, DismissalType, PublicUser } from "@/types";
import { api } from "@/lib/api";
import { RotateCcw, AlertTriangle, X, Loader2, Sliders, XCircle, Target } from "lucide-react";

interface ScorekeeperConsoleProps {
  matchId: string;
  liveScore: CricketLiveScore;
  participants: { user?: PublicUser | null }[];
  onScoreUpdated: (newScore: CricketLiveScore) => void;
}

export function ScorekeeperConsole({
  matchId,
  liveScore,
  participants,
  onScoreUpdated,
}: ScorekeeperConsoleProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Wicket Modal State
  const [isWicketModalOpen, setIsWicketModalOpen] = useState(false);
  const [dismissalType, setDismissalType] = useState<DismissalType>("BOWLED");
  const [dismissedId, setDismissedId] = useState<string>("");
  const [incomingBatsmanId, setIncomingBatsmanId] = useState<string>("");

  // Next Bowler prompt: driven by the server's awaiting_next_bowler flag. "Keep current bowler"
  // records which over the scorer skipped so the prompt stays closed until the next over ends.
  const [nextBowlerId, setNextBowlerId] = useState<string>("");
  const [skippedBowlerPromptAtBall, setSkippedBowlerPromptAtBall] = useState<number | null>(null);
  const isNextBowlerModalOpen =
    liveScore.awaiting_next_bowler && skippedBowlerPromptAtBall !== liveScore.legal_balls_bowled;

  // Innings break: openers and bowler for the next innings
  const [nextStrikerId, setNextStrikerId] = useState<string>("");
  const [nextNonStrikerId, setNextNonStrikerId] = useState<string>("");
  const [nextInningsBowlerId, setNextInningsBowlerId] = useState<string>("");

  const activePlayers = participants
    .map((p) => p.user)
    .filter((u): u is PublicUser => Boolean(u));

  const handleDelivery = async (params: CricketBallEventCreate) => {
    try {
      setSubmitting(true);
      setError(null);
      const updated = await api.recordCricketBall(matchId, params);
      onScoreUpdated(updated);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || "Failed to record delivery");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUndo = async () => {
    if (!confirm("Are you sure you want to undo the last delivery?")) return;
    try {
      setSubmitting(true);
      setError(null);
      const updated = await api.undoCricketBall(matchId);
      onScoreUpdated(updated);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || "Failed to undo delivery");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmWicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsWicketModalOpen(false);
    await handleDelivery({
      runs_off_bat: 0,
      is_wicket: true,
      dismissal_type: dismissalType,
      dismissed_player_id: dismissedId || liveScore.striker?.user_id || undefined,
      incoming_batsman_id: incomingBatsmanId || undefined,
    });
  };

  const handleConfirmNextBowler = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nextBowlerId) return;
    try {
      setSubmitting(true);
      setError(null);
      const updated = await api.changeCricketBowler(matchId, nextBowlerId);
      onScoreUpdated(updated);
      setNextBowlerId("");
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || "Failed to change bowler");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartNextInnings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nextStrikerId === nextNonStrikerId) {
      setError("Striker and non-striker must be different players.");
      return;
    }
    try {
      setSubmitting(true);
      setError(null);
      const updated = await api.startCricketInnings(matchId, {
        striker_id: nextStrikerId,
        non_striker_id: nextNonStrikerId,
        bowler_id: nextInningsBowlerId,
      });
      onScoreUpdated(updated);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || "Failed to start next innings");
    } finally {
      setSubmitting(false);
    }
  };

  if (liveScore.is_match_completed) {
    return null;
  }

  if (liveScore.awaiting_next_innings) {
    const selectClass =
      "w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs focus:outline-hidden";
    return (
      <div className="rounded-3xl bg-zinc-950 border border-emerald-900/60 p-5 space-y-4 shadow-2xl">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5" /> Innings Break
          </h4>
          <p className="text-xs text-zinc-400 mt-1">
            Innings {liveScore.innings_number} ended on {liveScore.total_runs}/{liveScore.total_wickets}. The
            chasing side needs {liveScore.total_runs + 1} to win. Choose their openers and the opening bowler.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/60 border border-red-800 text-red-300 text-xs rounded-xl flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleStartNextInnings} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="next-striker" className="block text-xs font-semibold text-zinc-300 mb-1">
              Opening Striker *
            </label>
            <select
              id="next-striker"
              required
              value={nextStrikerId}
              onChange={(e) => setNextStrikerId(e.target.value)}
              className={selectClass}
            >
              <option value="">-- Select --</option>
              {activePlayers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="next-non-striker" className="block text-xs font-semibold text-zinc-300 mb-1">
              Opening Non-Striker *
            </label>
            <select
              id="next-non-striker"
              required
              value={nextNonStrikerId}
              onChange={(e) => setNextNonStrikerId(e.target.value)}
              className={selectClass}
            >
              <option value="">-- Select --</option>
              {activePlayers
                .filter((p) => p.id !== nextStrikerId)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label htmlFor="next-innings-bowler" className="block text-xs font-semibold text-zinc-300 mb-1">
              Opening Bowler *
            </label>
            <select
              id="next-innings-bowler"
              required
              value={nextInningsBowlerId}
              onChange={(e) => setNextInningsBowlerId(e.target.value)}
              className={selectClass}
            >
              <option value="">-- Select --</option>
              {activePlayers
                .filter((p) => p.id !== nextStrikerId && p.id !== nextNonStrikerId)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name}
                  </option>
                ))}
            </select>
          </div>
          <div className="sm:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Start Innings {liveScore.innings_number + 1}
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (liveScore.is_innings_completed) {
    return null;
  }

  return (
    <div className="rounded-3xl bg-zinc-950 border border-emerald-900/60 p-5 space-y-4 shadow-2xl relative">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5" /> Scorekeeper Control Pad
        </h4>
        <button
          type="button"
          onClick={handleUndo}
          disabled={submitting || liveScore.legal_balls_bowled === 0}
          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800 disabled:opacity-40 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Undo Last Ball
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-950/60 border border-red-800 text-red-300 text-xs rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Runs Keypad */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-bold uppercase text-zinc-500">Runs Off Bat</span>
        <div className="grid grid-cols-6 gap-2">
          {[0, 1, 2, 3, 4, 6].map((run) => (
            <button
              key={run}
              type="button"
              disabled={submitting}
              onClick={() => handleDelivery({ runs_off_bat: run })}
              className={`py-3 rounded-2xl font-black text-base border transition-transform active:scale-95 flex items-center justify-center ${
                run === 6
                  ? "bg-purple-950/60 border-purple-600 text-purple-200 hover:bg-purple-900/80"
                  : run === 4
                  ? "bg-emerald-950/60 border-emerald-600 text-emerald-200 hover:bg-emerald-900/80"
                  : "bg-zinc-900 border-zinc-700 text-zinc-100 hover:bg-zinc-800"
              }`}
            >
              {run}
            </button>
          ))}
        </div>
      </div>

      {/* Extras and Wicket Action Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
        <button
          type="button"
          disabled={submitting}
          onClick={() =>
            handleDelivery({ runs_off_bat: 0, extras_type: "WIDE", extras_runs: liveScore.wide_penalty_runs })
          }
          className="py-2.5 px-3 rounded-xl bg-amber-950/50 border border-amber-700 text-amber-200 text-xs font-bold hover:bg-amber-900/70"
        >
          Wide (+{liveScore.wide_penalty_runs})
        </button>

        <button
          type="button"
          disabled={submitting}
          onClick={() =>
            handleDelivery({ runs_off_bat: 0, extras_type: "NO_BALL", extras_runs: liveScore.no_ball_penalty_runs })
          }
          className="py-2.5 px-3 rounded-xl bg-amber-950/50 border border-amber-700 text-amber-200 text-xs font-bold hover:bg-amber-900/70"
        >
          No Ball (+{liveScore.no_ball_penalty_runs})
        </button>

        <button
          type="button"
          disabled={submitting}
          onClick={() => handleDelivery({ runs_off_bat: 0, extras_type: "BYE", extras_runs: 1 })}
          className="py-2.5 px-3 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 text-xs font-semibold hover:bg-zinc-800"
        >
          Bye (+1)
        </button>

        <button
          type="button"
          disabled={submitting}
          onClick={() => handleDelivery({ runs_off_bat: 0, extras_type: "LEG_BYE", extras_runs: 1 })}
          className="py-2.5 px-3 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 text-xs font-semibold hover:bg-zinc-800"
        >
          Leg Bye (+1)
        </button>

        <button
          type="button"
          disabled={submitting}
          onClick={() => {
            setDismissedId(liveScore.striker?.user_id || "");
            setIsWicketModalOpen(true);
          }}
          className="col-span-2 sm:col-span-1 py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-lg shadow-rose-950/50 inline-flex items-center justify-center gap-1.5"
        >
          <XCircle className="w-3.5 h-3.5" /> WICKET
        </button>
      </div>

      {/* Wicket Modal */}
      {isWicketModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-rose-400 flex items-center gap-2">
                <XCircle className="w-4 h-4 text-rose-500" /> Record Wicket Dismissal
              </h3>
              <button
                type="button"
                onClick={() => setIsWicketModalOpen(false)}
                className="text-zinc-500 hover:text-zinc-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmWicket} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Dismissal Type
                </label>
                <select
                  value={dismissalType}
                  onChange={(e) => setDismissalType(e.target.value as DismissalType)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs focus:outline-hidden"
                >
                  <option value="BOWLED">Bowled</option>
                  <option value="CAUGHT">Caught</option>
                  <option value="LBW">LBW</option>
                  <option value="RUN_OUT">Run Out</option>
                  <option value="STUMPED">Stumped</option>
                  <option value="HIT_WICKET">Hit Wicket</option>
                  <option value="RETIRED_HURT">Retired Hurt</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Dismissed Batsman
                </label>
                <select
                  value={dismissedId}
                  onChange={(e) => setDismissedId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs focus:outline-hidden"
                >
                  {liveScore.striker && (
                    <option value={liveScore.striker.user_id}>
                      {liveScore.striker.name} (Striker)
                    </option>
                  )}
                  {liveScore.non_striker && (
                    <option value={liveScore.non_striker.user_id}>
                      {liveScore.non_striker.name} (Non-Striker)
                    </option>
                  )}
                </select>
              </div>

              {liveScore.total_wickets + 1 < liveScore.max_wickets && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Incoming Next Batsman *
                  </label>
                  <select
                    value={incomingBatsmanId}
                    onChange={(e) => setIncomingBatsmanId(e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs focus:outline-hidden"
                  >
                    <option value="">-- Choose Next Player --</option>
                    {activePlayers
                      .filter(
                        (p) =>
                          p.id !== liveScore.striker?.user_id &&
                          p.id !== liveScore.non_striker?.user_id
                      )
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.full_name}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsWicketModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                >
                  Confirm Wicket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Next Bowler Modal */}
      {isNextBowlerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-4">
            <div>
              <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-400" /> Over Completed ({liveScore.overs_completed} ov)
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                Strike has rotated ends. Select the bowler for the next over.
              </p>
            </div>

            <form onSubmit={handleConfirmNextBowler} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Next Bowler
                </label>
                <select
                  value={nextBowlerId}
                  onChange={(e) => setNextBowlerId(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs focus:outline-hidden"
                >
                  <option value="">-- Select Next Bowler --</option>
                  {activePlayers
                    .filter(
                      (p) =>
                        p.id !== liveScore.current_bowler?.user_id &&
                        p.id !== liveScore.striker?.user_id &&
                        p.id !== liveScore.non_striker?.user_id
                    )
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.full_name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSkippedBowlerPromptAtBall(liveScore.legal_balls_bowled)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-zinc-200"
                >
                  Keep Current Bowler
                </button>
                <button
                  type="submit"
                  disabled={submitting || !nextBowlerId}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Start Next Over
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
