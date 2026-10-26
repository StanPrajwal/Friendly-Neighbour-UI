import React from "react";
import { Star } from "lucide-react";

/** Colour band for a 0-10 performance rating. */
export function ratingTone(rating: number): string {
  if (rating >= 8) return "bg-emerald-500/15 text-emerald-300 border-emerald-500/40";
  if (rating >= 6) return "bg-sky-500/15 text-sky-300 border-sky-500/40";
  if (rating >= 4) return "bg-zinc-800 text-zinc-300 border-zinc-700";
  return "bg-red-500/10 text-red-300 border-red-500/30";
}

export const RatingBadge: React.FC<{ rating: number; size?: "sm" | "lg"; title?: string }> = ({
  rating,
  size = "sm",
  title = "Performance rating out of 10",
}) => (
  <span
    title={title}
    className={`inline-flex items-center gap-1 rounded-md border font-bold ${ratingTone(rating)} ${
      size === "lg" ? "px-2.5 py-1 text-base" : "px-1.5 py-0.5 text-[11px]"
    }`}
  >
    <Star className={size === "lg" ? "w-4 h-4" : "w-3 h-3"} />
    {rating.toFixed(1)}
  </span>
);
