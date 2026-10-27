"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle, Calculator } from "lucide-react";
import { api } from "@/lib/api";
import { formatSummary } from "@/lib/share";
import { CapacityCheck, CapacityResult } from "@/types";

/** Live "does it fit?" check: matches the format needs vs grounds x days x slots. */
export const CapacityPlanner: React.FC<{
  check: CapacityCheck;
  onUseSuggestion?: (s: CapacityResult["suggested"]) => void;
}> = ({ check, onUseSuggestion }) => {
  const key = JSON.stringify(check);
  const [result, setResult] = useState<{ key: string; value: CapacityResult | null } | null>(null);

  useEffect(() => {
    if (check.teams < 2) return;
    let cancelled = false;
    // Wait for the organizer to stop typing
    const timer = setTimeout(() => {
      api
        .checkTournamentCapacity(check)
        .then((value) => !cancelled && setResult({ key, value }))
        .catch(() => !cancelled && setResult({ key, value: null }));
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // `key` stands for every field of `check`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const r = result?.value;
  const stale = result?.key !== key;
  if (!r) {
    return (
      <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800 text-xs text-zinc-400 flex items-center gap-2">
        <Calculator className="w-4 h-4 text-zinc-500" /> Enter the team cap to see how many matches this needs.
      </div>
    );
  }

  return (
    <div
      className={`p-4 rounded-xl border space-y-2 transition-opacity ${stale ? "opacity-60" : ""} ${
        r.fits === false ? "bg-red-950/30 border-red-800/60" : r.fits ? "bg-emerald-950/30 border-emerald-800/60" : "bg-zinc-950/60 border-zinc-800"
      }`}
    >
      <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
        {r.fits === false ? (
          <AlertTriangle className="w-4 h-4 text-red-400" />
        ) : r.fits ? (
          <CheckCircle className="w-4 h-4 text-emerald-400" />
        ) : (
          <Calculator className="w-4 h-4 text-zinc-400" />
        )}
        {r.matches_needed} matches needed
        {r.slots_available != null && (
          <span className="font-normal text-zinc-400">
            {" "}
            · {r.slots_available} slots available · {r.fits ? "it fits" : "doesn't fit"}
          </span>
        )}
      </div>
      <p className="text-xs text-zinc-300">
        {r.pool_matches > 0 && (
          <>
            {r.pool_matches} {r.format === "LEAGUE" ? "league" : "pool"} matches
            {r.pool_sizes && r.pool_sizes.length > 1 && ` (pools of ${[...new Set(r.pool_sizes)].join(" and ")})`}
            {r.knockout_matches > 0 && " + "}
          </>
        )}
        {r.knockout_matches > 0 && `${r.knockout_matches} knockout matches for ${r.knockout_teams} teams`}
      </p>
      {r.notes.map((n) => (
        <p key={n} className="text-xs text-zinc-400">
          {n}
        </p>
      ))}
      {onUseSuggestion &&
        (r.suggested.format !== check.format ||
          (r.suggested.format === "POOLS_KNOCKOUT" &&
            (r.suggested.pool_count !== check.pool_count || r.suggested.advance_per_pool !== check.advance_per_pool))) && (
          <button
            type="button"
            onClick={() => onUseSuggestion(r.suggested)}
            className="text-xs font-semibold text-emerald-400 hover:underline"
          >
            Use the suggested setup for {r.teams} teams: {formatSummary(r.suggested)}
          </button>
        )}
      {r.slots_available == null && (
        <p className="text-xs text-zinc-500">Add grounds, days and slots per day to check it fits.</p>
      )}
    </div>
  );
};
