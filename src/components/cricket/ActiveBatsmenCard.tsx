"use client";

import React from "react";
import { Users } from "lucide-react";
import { CricketLiveBatsman } from "@/types";

interface ActiveBatsmenCardProps {
  striker: CricketLiveBatsman | null;
  nonStriker: CricketLiveBatsman | null;
}

export function ActiveBatsmenCard({ striker, nonStriker }: ActiveBatsmenCardProps) {
  const renderRow = (batsman: CricketLiveBatsman | null, isFacing: boolean) => {
    if (!batsman) {
      return (
        <tr className="border-b border-zinc-800/50 text-xs text-zinc-500">
          <td className="py-2.5 px-3">Waiting for batsman...</td>
          <td className="py-2.5 px-2 text-right">-</td>
          <td className="py-2.5 px-2 text-right">-</td>
          <td className="py-2.5 px-2 text-right">-</td>
          <td className="py-2.5 px-2 text-right">-</td>
          <td className="py-2.5 px-3 text-right">-</td>
        </tr>
      );
    }

    return (
      <tr className="border-b border-zinc-800/50 text-xs">
        <td className="py-2.5 px-3 font-semibold text-zinc-100 flex items-center gap-1.5">
          <span className="truncate max-w-[130px] sm:max-w-[180px]">{batsman.name}</span>
          {isFacing && (
            <span className="text-emerald-400 font-black text-sm" title="On Strike">
              *
            </span>
          )}
        </td>
        <td className="py-2.5 px-2 text-right font-black text-zinc-50">{batsman.runs}</td>
        <td className="py-2.5 px-2 text-right text-zinc-400">{batsman.balls}</td>
        <td className="py-2.5 px-2 text-right text-zinc-400">{batsman.fours}</td>
        <td className="py-2.5 px-2 text-right text-zinc-400">{batsman.sixes}</td>
        <td className="py-2.5 px-3 text-right font-medium text-emerald-400">{batsman.strike_rate}</td>
      </tr>
    );
  };

  return (
    <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-4 space-y-2.5">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-emerald-400" /> Current Batsmen
        </h4>
        <span className="text-[10px] text-emerald-400 font-semibold">* On strike</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-[10px] font-bold uppercase text-zinc-500 border-b border-zinc-800">
              <th className="pb-2 px-3">Batter</th>
              <th className="pb-2 px-2 text-right">R</th>
              <th className="pb-2 px-2 text-right">B</th>
              <th className="pb-2 px-2 text-right">4s</th>
              <th className="pb-2 px-2 text-right">6s</th>
              <th className="pb-2 px-3 text-right">SR</th>
            </tr>
          </thead>
          <tbody>
            {renderRow(striker, true)}
            {renderRow(nonStriker, false)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
