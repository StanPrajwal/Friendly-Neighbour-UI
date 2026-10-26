"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { StrengthTag } from "@/types";

export const MAX_STRENGTHS = 3;

// The lists are fixed per sport, so fetch each once per page load
const cache = new Map<string, Promise<StrengthTag[]>>();

function loadTags(sportSlug: string): Promise<StrengthTag[]> {
  if (!cache.has(sportSlug)) {
    cache.set(
      sportSlug,
      api.getStrengthTags(sportSlug).catch(() => {
        cache.delete(sportSlug);
        return [];
      })
    );
  }
  return cache.get(sportSlug)!;
}

/** The sport's strength list, e.g. [{ key: "fast_bowler", label: "Fast bowler" }]. */
export function useStrengthTags(sportSlug: string | undefined): StrengthTag[] {
  const [tags, setTags] = useState<StrengthTag[]>([]);
  useEffect(() => {
    if (!sportSlug) return;
    let cancelled = false;
    loadTags(sportSlug).then((t) => !cancelled && setTags(t));
    return () => {
      cancelled = true;
    };
  }, [sportSlug]);
  return tags;
}

export function tagLabel(tags: StrengthTag[], key: string): string {
  return tags.find((t) => t.key === key)?.label ?? key.replace(/_/g, " ");
}

interface StrengthPickerProps {
  sportSlug: string;
  selected: string[];
  onChange: (next: string[]) => void;
}

/** "Your best 3": chips from the sport's fixed list. */
export const StrengthPicker: React.FC<StrengthPickerProps> = ({ sportSlug, selected, onChange }) => {
  const tags = useStrengthTags(sportSlug);
  const full = selected.length >= MAX_STRENGTHS;

  const toggle = (key: string) => {
    if (selected.includes(key)) onChange(selected.filter((k) => k !== key));
    else if (!full) onChange([...selected, key]);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-zinc-300">
        Your strengths <span className="font-normal text-zinc-500">(pick up to {MAX_STRENGTHS})</span>
      </label>
      <div className="flex flex-wrap gap-1.5">
        {tags.map((t) => {
          const on = selected.includes(t.key);
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => toggle(t.key)}
              disabled={!on && full}
              aria-pressed={on}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                on
                  ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
