import React from "react";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "cricket" | "football" | "captain" | "player" | "beginner" | "intermediate" | "advanced" | "neutral";
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "neutral",
  className = "",
}) => {
  const styles = {
    cricket: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
    football: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
    captain: "bg-indigo-500/15 text-indigo-400 border border-indigo-500/30",
    player: "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30",
    beginner: "bg-blue-500/15 text-blue-400 border border-blue-500/30",
    intermediate: "bg-purple-500/15 text-purple-400 border border-purple-500/30",
    advanced: "bg-rose-500/15 text-rose-400 border border-rose-500/30",
    neutral: "bg-zinc-800 text-zinc-300 border border-zinc-700",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide uppercase ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
