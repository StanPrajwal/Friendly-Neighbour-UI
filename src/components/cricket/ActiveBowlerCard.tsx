"use client";

import React from "react";
import { Target } from "lucide-react";
import { CricketLiveBowler } from "@/types";

interface ActiveBowlerCardProps {
  bowler: CricketLiveBowler | null;
}

export function ActiveBowlerCard({ bowler }: ActiveBowlerCardProps) {
  if (!bowler) {
    return (
      <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-4 text-xs text-zinc-500">
        Awaiting next bowler selection...
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-4 space-y-2.5">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
          <Target className="w-3.5 h-3.5 text-emerald-400" /> Current Bowler
        </h4>
        <span className="text-xs font-bold text-zinc-200">{bowler.name}</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-[10px] font-bold uppercase text-zinc-500 border-b border-zinc-800">
              <th className="pb-2 px-3">Overs</th>
              <th className="pb-2 px-2 text-right">M</th>
              <th className="pb-2 px-2 text-right">R</th>
              <th className="pb-2 px-2 text-right">W</th>
              <th className="pb-2 px-3 text-right">Econ</th>
            </tr>
          </thead>
          <tbody>
            <tr className="text-xs">
              <td className="py-2.5 px-3 font-semibold text-zinc-100">{bowler.overs}</td>
              <td className="py-2.5 px-2 text-right text-zinc-400">{bowler.maidens}</td>
              <td className="py-2.5 px-2 text-right text-zinc-300 font-bold">{bowler.runs_conceded}</td>
              <td className="py-2.5 px-2 text-right font-black text-rose-400">{bowler.wickets}</td>
              <td className="py-2.5 px-3 text-right font-medium text-emerald-400">{bowler.economy}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
