"use client";

import React, { useState } from "react";
import { FootballMatchConfigCreate, FootballLiveScore } from "@/types";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Settings, AlertCircle, Activity, X } from "lucide-react";

interface FootballMatchSetupModalProps {
  matchId: string;
  isOpen: boolean;
  onClose: () => void;
  onConfigSaved: (score: FootballLiveScore) => void;
  initialTeamAName?: string;
  initialTeamBName?: string;
}

export function FootballMatchSetupModal({
  matchId,
  isOpen,
  onClose,
  onConfigSaved,
  initialTeamAName = "Red Devils",
  initialTeamBName = "Blue Warriors",
}: FootballMatchSetupModalProps) {
  const [halfDuration, setHalfDuration] = useState<number>(45);
  const [halvesCount, setHalvesCount] = useState<number>(2);
  const [extraTimeEnabled, setExtraTimeEnabled] = useState<boolean>(false);
  const [extraTimeHalfDuration, setExtraTimeHalfDuration] = useState<number>(15);
  const [penaltyShootoutEnabled, setPenaltyShootoutEnabled] = useState<boolean>(true);
  const [maxSubstitutions, setMaxSubstitutions] = useState<number | null>(5);
  const [teamAName, setTeamAName] = useState<string>(initialTeamAName);
  const [teamBName, setTeamBName] = useState<string>(initialTeamBName);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const payload: FootballMatchConfigCreate = {
      half_duration_minutes: Number(halfDuration),
      halves_count: Number(halvesCount),
      extra_time_enabled: Boolean(extraTimeEnabled),
      extra_time_half_minutes: Number(extraTimeHalfDuration),
      penalty_shootout_enabled: Boolean(penaltyShootoutEnabled),
      max_substitutions: maxSubstitutions ? Number(maxSubstitutions) : null,
      team_a_name: teamAName.trim() || "Team A",
      team_b_name: teamBName.trim() || "Team B",
    };

    try {
      const liveScore = await api.configureFootballMatch(matchId, payload);
      onConfigSaved(liveScore);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to configure football match");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-3xl bg-zinc-950 border border-zinc-800 p-6 space-y-5 shadow-2xl overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-sm">
              <Activity className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-100">Football Match Setup</h3>
              <p className="text-xs text-zinc-400">
                Configure timing, halves, extra time, and substitutions
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-white text-sm"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs font-semibold text-rose-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Team Names */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Home Team Name
              </label>
              <input
                type="text"
                required
                value={teamAName}
                onChange={(e) => setTeamAName(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Away Team Name
              </label>
              <input
                type="text"
                required
                value={teamBName}
                onChange={(e) => setTeamBName(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Timing & Halves */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Half Duration (Minutes)
              </label>
              <select
                value={halfDuration}
                onChange={(e) => setHalfDuration(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none"
              >
                <option value={15}>15 mins (Fast 7v7)</option>
                <option value={20}>20 mins (Community 7v7)</option>
                <option value={25}>25 mins (Casual)</option>
                <option value={30}>30 mins (Local Tournament)</option>
                <option value={35}>35 mins</option>
                <option value={40}>40 mins</option>
                <option value={45}>45 mins (Full 90&apos; Match)</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Number of Halves
              </label>
              <select
                value={halvesCount}
                onChange={(e) => setHalvesCount(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none"
              >
                <option value={1}>1 Half (Single Period)</option>
                <option value={2}>2 Halves (Standard)</option>
                <option value={4}>4 Quarters</option>
              </select>
            </div>
          </div>

          {/* Substitutions */}
          <div>
            <label className="text-[11px] font-semibold text-zinc-400 uppercase">
              Max Substitutions per Team
            </label>
            <select
              value={maxSubstitutions ?? "unlimited"}
              onChange={(e) =>
                setMaxSubstitutions(
                  e.target.value === "unlimited" ? null : Number(e.target.value)
                )
              }
              className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none"
            >
              <option value="unlimited">Unlimited (Roll on / Roll off)</option>
              <option value={3}>3 Substitutions</option>
              <option value={5}>5 Substitutions (FIFA Standard)</option>
              <option value={7}>7 Substitutions</option>
            </select>
          </div>

          {/* Extra Time & Shootouts Toggle */}
          <div className="p-3 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-3">
            <label className="flex items-center justify-between text-xs font-semibold text-zinc-200 cursor-pointer">
              <span>Extra Time on Draw</span>
              <input
                type="checkbox"
                checked={extraTimeEnabled}
                onChange={(e) => setExtraTimeEnabled(e.target.checked)}
                className="rounded-sm accent-emerald-500"
              />
            </label>

            {extraTimeEnabled && (
              <div className="pt-2 border-t border-zinc-800">
                <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                  Extra Time Half Duration (Minutes)
                </label>
                <input
                  type="number"
                  min="2"
                  max="30"
                  value={extraTimeHalfDuration}
                  onChange={(e) => setExtraTimeHalfDuration(Number(e.target.value))}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 focus:outline-none"
                />
              </div>
            )}

            <label className="flex items-center justify-between text-xs font-semibold text-zinc-200 cursor-pointer pt-1">
              <span>Penalty Shootout on Draw</span>
              <input
                type="checkbox"
                checked={penaltyShootoutEnabled}
                onChange={(e) => setPenaltyShootoutEnabled(e.target.checked)}
                className="rounded-sm accent-emerald-500"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-zinc-800 text-zinc-400 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
            >
              {loading ? "Starting Setup..." : "Save & Open Scoreboard"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
