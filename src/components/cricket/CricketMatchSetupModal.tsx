"use client";

import React, { useState } from "react";
import { CricketMatchConfigCreate, CricketLiveScore, TossDecision, User } from "@/types";
import { api } from "@/lib/api";
import { X, Play, Loader2, Trophy } from "lucide-react";

interface CricketMatchSetupModalProps {
  matchId: string;
  participants: { user?: User | null }[];
  onConfigured: (liveScore: CricketLiveScore) => void;
  onClose: () => void;
}

export function CricketMatchSetupModal({
  matchId,
  participants,
  onConfigured,
  onClose,
}: CricketMatchSetupModalProps) {
  const [overs, setOvers] = useState(20);
  const [wickets, setWickets] = useState(10);
  const [tossDecision, setTossDecision] = useState<TossDecision>("BAT");
  const [strikerId, setStrikerId] = useState("");
  const [nonStrikerId, setNonStrikerId] = useState("");
  const [bowlerId, setBowlerId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const players = participants
    .map((p) => p.user)
    .filter((u): u is User => Boolean(u));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!strikerId || !nonStrikerId || !bowlerId) {
      setError("Please select the opening striker, non-striker, and opening bowler.");
      return;
    }

    if (strikerId === nonStrikerId) {
      setError("Opening striker and non-striker must be different players.");
      return;
    }

    try {
      setSubmitting(true);
      const payload: CricketMatchConfigCreate = {
        overs_per_innings: Number(overs),
        wickets_per_innings: Number(wickets),
        total_innings: 2,
        toss_decision: tossDecision,
        opening_striker_id: strikerId,
        opening_non_striker_id: nonStrikerId,
        opening_bowler_id: bowlerId,
      };

      const liveScore = await api.configureCricketMatch(matchId, payload);
      onConfigured(liveScore);
      onClose();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || "Failed to initialize cricket scoreboard");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
          <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-emerald-400" />
            Initialize Cricket Scoreboard
          </h3>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-950/60 border border-red-800 text-red-300 text-xs rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Overs & Wickets */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Overs per Innings
              </label>
              <select
                value={overs}
                onChange={(e) => setOvers(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs focus:outline-hidden"
              >
                {[5, 8, 10, 12, 15, 20].map((o) => (
                  <option key={o} value={o}>
                    {o} Overs
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Wickets per Innings
              </label>
              <select
                value={wickets}
                onChange={(e) => setWickets(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs focus:outline-hidden"
              >
                {[3, 5, 8, 10].map((w) => (
                  <option key={w} value={w}>
                    {w} Wickets (All Out)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Toss */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Toss Decision
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(["BAT", "BOWL"] as TossDecision[]).map((dec) => (
                <button
                  type="button"
                  key={dec}
                  onClick={() => setTossDecision(dec)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                    tossDecision === dec
                      ? "bg-emerald-950/60 border-emerald-500 text-emerald-300"
                      : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                  }`}
                >
                  {dec === "BAT" ? "🏏 Bat First" : "🎯 Bowl First"}
                </button>
              ))}
            </div>
          </div>

          {/* Opening Batsmen & Bowler */}
          <div className="space-y-3 pt-1 border-t border-zinc-800/80">
            <span className="text-[10px] font-bold uppercase text-zinc-500 tracking-wider">
              Starting Pair & Bowler
            </span>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Opening Striker (On Strike) *
              </label>
              <select
                value={strikerId}
                onChange={(e) => setStrikerId(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs focus:outline-hidden"
              >
                <option value="">-- Choose Striker --</option>
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Opening Non-Striker *
              </label>
              <select
                value={nonStrikerId}
                onChange={(e) => setNonStrikerId(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs focus:outline-hidden"
              >
                <option value="">-- Choose Non-Striker --</option>
                {players
                  .filter((p) => p.id !== strikerId)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.full_name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Opening Bowler *
              </label>
              <select
                value={bowlerId}
                onChange={(e) => setBowlerId(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs focus:outline-hidden"
              >
                <option value="">-- Choose Bowler --</option>
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-zinc-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-lg shadow-emerald-950/60"
            >
              {submitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              Start Live Scoring
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
