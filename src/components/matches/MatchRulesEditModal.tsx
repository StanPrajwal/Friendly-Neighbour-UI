"use client";

import React, { useState } from "react";
import { Match, RuleMode, MatchRulesUpdate } from "@/types";
import { api } from "@/lib/api";
import { X, Sliders, Clock, AlertCircle, Loader2, Trophy, Flame } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface MatchRulesEditModalProps {
  match: Match;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: (updatedMatch: Match) => void;
}

export function MatchRulesEditModal({
  match,
  isOpen,
  onClose,
  onUpdated,
}: MatchRulesEditModalProps) {
  const isCricket = match.sport?.slug === "cricket";
  const confirmedCount = match.participants?.filter((p) => p.status === "CONFIRMED").length || 1;

  const [ruleMode, setRuleMode] = useState<RuleMode>(match.rule_mode || "STANDARD");
  const [matchFormat, setMatchFormat] = useState(match.match_format);
  const [teamSize, setTeamSize] = useState(match.team_size);
  const [totalSlots, setTotalSlots] = useState(match.total_slots);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState<number | "">(
    match.time_limit_minutes || ""
  );
  const [rulesOrNotes, setRulesOrNotes] = useState(match.rules_or_notes || "");
  const [customRules, setCustomRules] = useState<Record<string, any>>(
    match.custom_rules || {
      rolling_subs: true,
      wide_penalty_runs: 1,
      reball_on_wide: true,
    }
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (Number(totalSlots) < confirmedCount) {
      setError(`Total slots cannot be less than confirmed player count (${confirmedCount}).`);
      return;
    }

    try {
      setSubmitting(true);
      const payload: MatchRulesUpdate = {
        rule_mode: ruleMode,
        match_format: matchFormat.trim(),
        team_size: Number(teamSize),
        total_slots: Number(totalSlots),
        time_limit_minutes: timeLimitMinutes ? Number(timeLimitMinutes) : null,
        custom_rules: ruleMode === "CASUAL" ? customRules : null,
        rules_or_notes: rulesOrNotes.trim() || null,
      };

      const updated = await api.updateMatchRules(match.id, payload);
      onUpdated(updated);
      onClose();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || "Failed to update match rules.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-lg w-full p-5 shadow-2xl relative flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div>
            <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              Configure Match Rules
            </h3>
            <p className="text-xs text-zinc-400">
              Set standard regulation or casual turf/gully house rules.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Rule Mode Toggle */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Rule Profile</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setRuleMode("STANDARD");
                  if (isCricket) {
                    setMatchFormat("T20");
                    setTeamSize(11);
                    setTotalSlots(Math.max(22, confirmedCount));
                  } else {
                    setMatchFormat("7-a-side");
                    setTeamSize(7);
                    setTotalSlots(Math.max(14, confirmedCount));
                  }
                  setTimeLimitMinutes(90);
                }}
                className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all ${
                  ruleMode === "STANDARD"
                    ? "bg-emerald-500/10 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500/50"
                    : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                }`}
              >
                <span className="text-xs font-bold text-zinc-100 inline-flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" /> Standard
                </span>
                <span className="text-[11px] text-zinc-400">Official regulation format</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRuleMode("CASUAL");
                  if (isCricket) {
                    setMatchFormat("Box Cricket");
                    setTeamSize(5);
                    setTotalSlots(Math.max(10, confirmedCount));
                    setTimeLimitMinutes(45);
                    setCustomRules({
                      preset: "BOX_CRICKET",
                      overs: 6,
                      wickets: 4,
                      wide_penalty_runs: 2,
                      reball_on_wide: false,
                    });
                  } else {
                    setMatchFormat("5-a-side Turf");
                    setTeamSize(5);
                    setTotalSlots(Math.max(10, confirmedCount));
                    setTimeLimitMinutes(30);
                    setCustomRules({
                      preset: "TURF_5V5",
                      rolling_subs: true,
                      no_offside: true,
                    });
                  }
                }}
                className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all ${
                  ruleMode === "CASUAL"
                    ? "bg-emerald-500/10 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500/50"
                    : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                }`}
              >
                <span className="text-xs font-bold text-zinc-100 inline-flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-400" /> Casual / Turf
                </span>
                <span className="text-[11px] text-zinc-400">Flexible squad & house rules</span>
              </button>
            </div>
          </div>

          {/* Format and Size Fields */}
          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Format"
              value={matchFormat}
              onChange={(e) => setMatchFormat(e.target.value)}
              required
            />
            <Input
              label="Team Size"
              type="number"
              min={1}
              max={25}
              value={teamSize}
              onChange={(e) => setTeamSize(Number(e.target.value))}
              required
            />
            <Input
              label={`Slots (min ${confirmedCount})`}
              type="number"
              min={confirmedCount}
              max={50}
              value={totalSlots}
              onChange={(e) => setTotalSlots(Number(e.target.value))}
              required
            />
          </div>

          {/* Time Limit */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              Duration / Time Limit (Minutes)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {[20, 30, 45, 60, 90].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setTimeLimitMinutes(mins)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    timeLimitMinutes === mins
                      ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold"
                      : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                  }`}
                >
                  {mins}m
                </button>
              ))}
              <button
                type="button"
                onClick={() => setTimeLimitMinutes("")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  timeLimitMinutes === ""
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold"
                    : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                }`}
              >
                No Limit
              </button>
            </div>
          </div>

          {/* Casual House Rules Options */}
          {ruleMode === "CASUAL" && (
            <div className="space-y-2 pt-2 border-t border-zinc-800">
              <label className="text-xs font-semibold text-zinc-300">House Rules</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-300">
                {isCricket ? (
                  <>
                    <label className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900 border border-zinc-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(customRules.last_man_standing)}
                        onChange={(e) =>
                          setCustomRules((prev) => ({
                            ...prev,
                            last_man_standing: e.target.checked,
                          }))
                        }
                        className="rounded border-zinc-700 text-emerald-500 focus:ring-emerald-500"
                      />
                      <span>Last Man Stands</span>
                    </label>
                    <label className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900 border border-zinc-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={customRules.wide_penalty_runs === 2 && !customRules.reball_on_wide}
                        onChange={(e) =>
                          setCustomRules((prev) => ({
                            ...prev,
                            wide_penalty_runs: e.target.checked ? 2 : 1,
                            reball_on_wide: !e.target.checked,
                          }))
                        }
                        className="rounded border-zinc-700 text-emerald-500 focus:ring-emerald-500"
                      />
                      <span>Wide = 2 runs (No Re-ball)</span>
                    </label>
                  </>
                ) : (
                  <>
                    <label className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900 border border-zinc-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(customRules.rolling_subs)}
                        onChange={(e) =>
                          setCustomRules((prev) => ({
                            ...prev,
                            rolling_subs: e.target.checked,
                          }))
                        }
                        className="rounded border-zinc-700 text-emerald-500 focus:ring-emerald-500"
                      />
                      <span>Rolling Substitutions</span>
                    </label>
                    <label className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900 border border-zinc-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(customRules.no_offside)}
                        onChange={(e) =>
                          setCustomRules((prev) => ({
                            ...prev,
                            no_offside: e.target.checked,
                          }))
                        }
                        className="rounded border-zinc-700 text-emerald-500 focus:ring-emerald-500"
                      />
                      <span>No Offside Rule</span>
                    </label>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Rules / Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Rules & Notes</label>
            <textarea
              rows={2}
              value={rulesOrNotes}
              onChange={(e) => setRulesOrNotes(e.target.value)}
              placeholder="e.g. Turf shoes only, 6 overs per innings, no chucking..."
              className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={submitting}>
              Save Rules
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
