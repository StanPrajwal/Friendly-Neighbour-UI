"use client";

import React, { useEffect, useState } from "react";
import { Award } from "lucide-react";
import { api } from "@/lib/api";
import { MatchPlayerStats } from "@/types";
import { Card, CardHeader } from "@/components/ui/Card";
import { RatingBadge } from "@/components/stats/RatingBadge";

/** Player of the match and everyone's rated performance, for a completed match. */
export const MatchPerformanceCard: React.FC<{ matchId: string }> = ({ matchId }) => {
  const [data, setData] = useState<MatchPlayerStats | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .getMatchPlayerStats(matchId)
      .then((d) => !cancelled && setData(d))
      .catch(() => !cancelled && setData(null));
    return () => {
      cancelled = true;
    };
  }, [matchId]);

  if (!data || data.players.length === 0) return null;
  const potm = data.player_of_the_match;

  return (
    <Card>
      <CardHeader title="Player Performances" description="Rated automatically from this match's scoring." />
      {potm && (
        <div className="flex items-center justify-between gap-3 p-3 mb-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <div>
              <p className="text-[11px] uppercase font-semibold text-amber-300">Player of the match</p>
              <p className="text-sm font-bold text-zinc-100">{potm.full_name}</p>
              {potm.line && <p className="text-xs text-zinc-300">{potm.line}</p>}
            </div>
          </div>
          {potm.performance_rating != null && <RatingBadge rating={potm.performance_rating} size="lg" />}
        </div>
      )}
      <div className="divide-y divide-zinc-800">
        {data.players.map((p) => (
          <div key={p.user_id} className="flex items-center justify-between gap-3 py-2">
            <div>
              <p className="text-xs font-semibold text-zinc-100">{p.full_name}</p>
              <p className="text-[11px] text-zinc-400">{p.line || "Nothing recorded"}</p>
            </div>
            {p.performance_rating != null ? (
              <RatingBadge rating={p.performance_rating} />
            ) : (
              <span className="text-[11px] text-zinc-500">Not rated</span>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
};
