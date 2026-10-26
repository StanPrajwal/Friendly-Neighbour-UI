"use client";

import React, { useEffect, useState } from "react";
import { Activity, Sparkles, Target } from "lucide-react";
import { api } from "@/lib/api";
import { PlayerCareerStats, StatsPeriod } from "@/types";
import { Card, CardHeader } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { cricketFormLabel, footballFormLabel, highScore, statOrDash } from "@/lib/stats";
import { RatingBadge } from "@/components/stats/RatingBadge";

type Sport = "cricket" | "football";

const PERIODS: { value: StatsPeriod; label: string }[] = [
  { value: "all", label: "All time" },
  { value: "year", label: "This year" },
  { value: "last10", label: "Last 10" },
];

const Chip: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({
  active,
  onClick,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
      active
        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
        : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200"
    }`}
  >
    {children}
  </button>
);

const StatGrid: React.FC<{ items: [string, string | number][] }> = ({ items }) => (
  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
    {items.map(([label, value]) => (
      <div key={label} className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 text-center">
        <div className="text-lg font-bold text-zinc-100">{value}</div>
        <div className="text-[11px] text-zinc-400">{label}</div>
      </div>
    ))}
  </div>
);

/** Career rating, or how many more rated matches are needed before one is shown. */
const RatingSummary: React.FC<{ rating: number | null; ratedMatches: number }> = ({ rating, ratedMatches }) =>
  rating !== null ? (
    <div className="flex items-center gap-2">
      <RatingBadge rating={rating} size="lg" title="Career performance rating out of 10" />
      <span className="text-xs text-zinc-400">from {ratedMatches} rated matches, recent form counts most</span>
    </div>
  ) : (
    <p className="text-xs text-zinc-400">
      Rating appears after 3 rated matches ({ratedMatches} so far).
    </p>
  );

const FormChip: React.FC<{ label: string; rating?: number | null }> = ({ label, rating }) => (
  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-[11px] font-semibold text-zinc-200">
    {label}
    {rating !== null && rating !== undefined && <span className="text-zinc-400 font-normal">· {rating.toFixed(1)}</span>}
  </span>
);

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-400 pt-2">{children}</h4>
);

/** Career stats with format and period filters, built from completed matches. */
export const PlayerStatsPanel: React.FC<{ userId: string }> = ({ userId }) => {
  const [sport, setSport] = useState<Sport>("cricket");
  const [matchFormat, setMatchFormat] = useState<string>("");
  const [period, setPeriod] = useState<StatsPeriod>("all");
  // Results are tagged with the filters they were fetched for; anything else means a fetch is in flight
  const key = `${userId}|${matchFormat}|${period}`;
  const [result, setResult] = useState<{ key: string; stats: PlayerCareerStats | null; error: string | null } | null>(null);
  const [lastStats, setLastStats] = useState<PlayerCareerStats | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .getUserCareerStats(userId, { match_format: matchFormat || undefined, period })
      .then((s) => {
        if (cancelled) return;
        setResult({ key, stats: s, error: null });
        setLastStats(s);
      })
      .catch(() => !cancelled && setResult({ key, stats: null, error: "Could not load statistics." }));
    return () => {
      cancelled = true;
    };
  }, [key, userId, matchFormat, period]);

  const loading = result?.key !== key;
  const error = loading ? null : result?.error ?? null;
  // Keep showing the previous numbers (dimmed) while new filters load
  const stats = loading ? lastStats : result?.stats ?? null;

  const switchSport = (next: Sport) => {
    setSport(next);
    setMatchFormat(""); // formats differ between sports
  };

  const formats = stats?.formats[sport] ?? [];
  const c = stats?.cricket;
  const f = stats?.football;
  const played = sport === "cricket" ? c?.matches_played ?? 0 : f?.matches_played ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Chip active={sport === "cricket"} onClick={() => switchSport("cricket")}>
          <Target className="w-3.5 h-3.5 inline mr-1 text-amber-400" /> Cricket
        </Chip>
        <Chip active={sport === "football"} onClick={() => switchSport("football")}>
          <Activity className="w-3.5 h-3.5 inline mr-1 text-emerald-400" /> Football
        </Chip>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Chip active={!matchFormat} onClick={() => setMatchFormat("")}>
          All formats
        </Chip>
        {formats.map((fmt) => (
          <Chip key={fmt} active={matchFormat === fmt} onClick={() => setMatchFormat(fmt)}>
            {fmt}
          </Chip>
        ))}
        <span className="w-px h-5 bg-zinc-800 mx-1" />
        {PERIODS.map((p) => (
          <Chip key={p.value} active={period === p.value} onClick={() => setPeriod(p.value)}>
            {p.label}
          </Chip>
        ))}
      </div>

      {loading && !stats ? (
        <LoadingSpinner message="Calculating match statistics..." className="py-12" />
      ) : error ? (
        <p className="text-xs text-red-400">{error}</p>
      ) : played === 0 ? (
        <Card className="p-6 text-center text-xs text-zinc-400">
          No completed {sport} matches {matchFormat || period !== "all" ? "for these filters " : ""}yet. Stats appear
          here after a scored match ends.
        </Card>
      ) : sport === "cricket" && c ? (
        <Card className={loading ? "opacity-60" : ""}>
          <CardHeader title="Cricket Statistics" description={`${c.matches_played} completed matches`} />
          <div className="space-y-3">
            <RatingSummary rating={c.rating} ratedMatches={c.rated_matches} />
            {c.recent_form.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-zinc-400 mr-1">Recent form</span>
                {c.recent_form.map((item) => (
                  <FormChip key={item.match_id} label={cricketFormLabel(item)} rating={item.performance_rating} />
                ))}
              </div>
            )}

            <SectionTitle>Batting</SectionTitle>
            <StatGrid
              items={[
                ["Innings", c.innings_batted],
                ["Runs", c.total_runs],
                ["Highest", highScore(c.highest_score, c.highest_score_not_out, c.innings_batted > 0)],
                ["Average", statOrDash(c.batting_average)],
                ["Strike rate", statOrDash(c.balls_faced ? c.strike_rate : null)],
                ["Not outs", c.not_outs],
                ["4s / 6s", `${c.fours} / ${c.sixes}`],
                ["30s / 50s / 100s", `${c.thirties} / ${c.fifties} / ${c.hundreds}`],
                ["Ducks", c.ducks],
                ["Balls faced", c.balls_faced],
                ["Dot ball %", `${c.dot_ball_percentage}%`],
                ["Boundary %", `${c.boundary_percentage}%`],
              ]}
            />

            <SectionTitle>Bowling</SectionTitle>
            <StatGrid
              items={[
                ["Innings", c.innings_bowled],
                ["Overs", c.overs_bowled],
                ["Wickets", c.wickets_taken],
                ["Best", c.best_bowling ?? "–"],
                ["Economy", statOrDash(c.balls_bowled ? c.bowling_economy : null)],
                ["Average", statOrDash(c.bowling_average)],
                ["Strike rate", statOrDash(c.bowling_strike_rate, 1)],
                ["Maidens", c.maidens],
                ["Dot ball %", `${c.bowling_dot_ball_percentage}%`],
                ["Wides / No-balls", `${c.wides} / ${c.no_balls}`],
                ["3-wicket hauls", c.three_wicket_hauls],
                ["Runs conceded", c.runs_conceded],
              ]}
            />

            <SectionTitle>Fielding</SectionTitle>
            <StatGrid
              items={[
                ["Catches", c.catches],
                ["Run-outs", c.run_outs],
                ["Stumpings", c.stumpings],
              ]}
            />
          </div>
        </Card>
      ) : f ? (
        <Card className={loading ? "opacity-60" : ""}>
          <CardHeader title="Football Statistics" description={`${f.matches_played} completed matches`} />
          <div className="space-y-3">
            <RatingSummary rating={f.rating} ratedMatches={f.rated_matches} />
            {f.recent_form.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-zinc-400 mr-1">Recent form</span>
                {f.recent_form.map((item) => (
                  <FormChip key={item.match_id} label={footballFormLabel(item)} rating={item.performance_rating} />
                ))}
              </div>
            )}
            <StatGrid
              items={[
                ["Matches", f.matches_played],
                ["Goals", f.goals],
                ["Assists", f.assists],
                ["Goals + assists", f.goal_contributions],
                ["Goals / match", statOrDash(f.goals_per_match)],
                ["Penalty goals", f.penalty_goals],
                ["Own goals", f.own_goals],
                ["Yellow / Red", `${f.yellow_cards} / ${f.red_cards}`],
                ["Came on as sub", f.substitutions_in],
              ]}
            />
          </div>
        </Card>
      ) : null}

      <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-400 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>
          Calculated automatically from the ball-by-ball and match-event scoring of completed matches. Cancelled matches
          never count.
        </span>
      </div>
    </div>
  );
};
