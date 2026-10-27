"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trophy } from "lucide-react";
import { api } from "@/lib/api";
import { withNext } from "@/lib/redirect";
import { Sport, TieResolution, TournamentFormat } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { CapacityPlanner } from "@/components/tournaments/CapacityPlanner";

const FORMATS: { value: TournamentFormat; label: string; hint: string }[] = [
  { value: "POOLS_KNOCKOUT", label: "Pools + knockout", hint: "One or more pools, then a bracket" },
  { value: "LEAGUE", label: "League", hint: "Everyone plays everyone, top 2 play the final" },
  { value: "KNOCKOUT", label: "Knockout", hint: "Lose and you're out" },
];

const selectClass =
  "w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm focus:outline-hidden focus:ring-1 focus:ring-emerald-500";

const toInt = (v: string) => (v === "" ? null : Math.max(0, Math.floor(Number(v))));

export default function CreateTournamentPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [sports, setSports] = useState<Sport[]>([]);

  const [name, setName] = useState("");
  const [sportId, setSportId] = useState("");
  const [city, setCity] = useState("");
  const [venue, setVenue] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [matchFormat, setMatchFormat] = useState("");
  const [format, setFormat] = useState<TournamentFormat>("POOLS_KNOCKOUT");
  const [poolCount, setPoolCount] = useState<number | null>(4);
  const [advance, setAdvance] = useState<number | null>(2);
  const [teamCap, setTeamCap] = useState<number | null>(16);
  const [rosterMin, setRosterMin] = useState<number | null>(6);
  const [rosterMax, setRosterMax] = useState<number | null>(12);
  const [autoApprove, setAutoApprove] = useState(false);
  const [tie, setTie] = useState<TieResolution>("SUPER_OVER");
  const [grounds, setGrounds] = useState<number | null>(null);
  const [days, setDays] = useState<number | null>(null);
  const [slots, setSlots] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getSports().then((s) => {
      setSports(s);
      if (s[0]) setSportId((current) => current || s[0].id);
    });
  }, []);

  if (authLoading) return <LoadingSpinner message="Loading..." className="py-20" />;
  if (!user || user.is_guest) {
    return (
      <Card className="max-w-md mx-auto text-center space-y-3">
        <Trophy className="w-8 h-8 mx-auto text-amber-400" />
        <h1 className="text-lg font-bold text-zinc-100">Organize a tournament</h1>
        <p className="text-sm text-zinc-400">
          {user?.is_guest
            ? "Save your account with an email and password first (on your profile)."
            : "Sign in to set up a tournament and share its registration link."}
        </p>
        {!user && (
          <Link href={withNext("/login", "/tournaments/create")}>
            <Button>Log in</Button>
          </Link>
        )}
      </Card>
    );
  }

  const isCricket = sports.find((s) => s.id === sportId)?.slug === "cricket";
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!teamCap || !rosterMin || !rosterMax) {
      setError("Team cap and roster sizes are required.");
      return;
    }
    setSaving(true);
    try {
      const t = await api.createTournament({
        name,
        sport_id: sportId,
        city: city || null,
        venue_name: venue || null,
        start_date: startDate,
        end_date: endDate || startDate,
        match_format: matchFormat,
        format,
        pool_count: format === "POOLS_KNOCKOUT" ? poolCount || 1 : null,
        advance_per_pool: format === "POOLS_KNOCKOUT" ? advance || 2 : null,
        team_cap: teamCap,
        roster_min: rosterMin,
        roster_max: rosterMax,
        auto_approve: autoApprove,
        tie_resolution: tie,
        grounds,
        match_days: days,
        slots_per_day: slots,
      });
      router.push(`/tournaments/${t.id}`);
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Could not create the tournament.");
      setSaving(false);
    }
  };

  const num = (value: number | null, set: (v: number | null) => void) => ({
    type: "number",
    min: 0,
    value: value ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(toInt(e.target.value)),
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link href="/tournaments" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Tournaments
      </Link>
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-100">Organize a tournament</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Set it up, then open registration and share the link with captains. Players don&apos;t need accounts.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader title="Basics" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Tournament name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Koramangala Box Cricket Cup" required minLength={3} maxLength={128} />
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-300">Sport</label>
              <select value={sportId} onChange={(e) => setSportId(e.target.value)} className={selectClass}>
                {sports.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Match format"
              value={matchFormat}
              onChange={(e) => setMatchFormat(e.target.value)}
              placeholder={isCricket ? "Box Cricket, 6 overs" : "5-a-side, 2 x 20 min"}
              required
              minLength={2}
              maxLength={64}
            />
            <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Bengaluru" maxLength={128} />
            <Input label="Main venue (optional)" value={venue} onChange={(e) => setVenue(e.target.value)} maxLength={255} />
            <div className="grid grid-cols-2 gap-2">
              <Input label="Starts" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
              <Input label="Ends" type="date" value={endDate} min={startDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Format and capacity" description="Pools are optional: one pool, several, or straight knockout." />
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {FORMATS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFormat(f.value)}
                  aria-pressed={format === f.value}
                  className={`p-3 rounded-xl border text-left ${
                    format === f.value ? "border-emerald-500/60 bg-emerald-500/10" : "border-zinc-800 bg-zinc-900 hover:border-zinc-700"
                  }`}
                >
                  <span className="block text-sm font-semibold text-zinc-100">{f.label}</span>
                  <span className="block text-xs text-zinc-400">{f.hint}</span>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Input label="Team cap" {...num(teamCap, setTeamCap)} max={256} required />
              {format === "POOLS_KNOCKOUT" && (
                <>
                  <Input label="Pools" {...num(poolCount, setPoolCount)} max={64} />
                  <Input label="Top N per pool advance" {...num(advance, setAdvance)} max={8} />
                </>
              )}
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Input label="Grounds" {...num(grounds, setGrounds)} max={50} placeholder="e.g. 2" />
              <Input label="Match days" {...num(days, setDays)} max={60} placeholder="e.g. 2" />
              <Input label="Slots per day" {...num(slots, setSlots)} max={24} placeholder="e.g. 8" />
            </div>
            <CapacityPlanner
              check={{
                teams: teamCap ?? 0,
                format,
                pool_count: format === "POOLS_KNOCKOUT" ? poolCount || 1 : null,
                advance_per_pool: format === "POOLS_KNOCKOUT" ? advance || 2 : null,
                grounds: grounds || null,
                match_days: days || null,
                slots_per_day: slots || null,
              }}
              onUseSuggestion={(s) => {
                setFormat(s.format);
                if (s.pool_count) setPoolCount(s.pool_count);
                if (s.advance_per_pool) setAdvance(s.advance_per_pool);
              }}
            />
          </div>
        </Card>

        <Card>
          <CardHeader title="Teams and rules" />
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input label="Min players per team" {...num(rosterMin, setRosterMin)} max={30} required />
              <Input label="Max players per team" {...num(rosterMax, setRosterMax)} max={40} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-300">Tied knockout match</label>
              <select value={tie} onChange={(e) => setTie(e.target.value as TieResolution)} className={selectClass}>
                <option value="SUPER_OVER">{isCricket ? "Super over" : "Penalties"} (you can still decide on the day if running late)</option>
                <option value="ORGANIZER_DECIDES">Organizer decides (fewer wickets lost, pool position, boundaries, coin toss)</option>
              </select>
            </div>
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" checked={autoApprove} onChange={(e) => setAutoApprove(e.target.checked)} className="mt-1 w-4 h-4 accent-emerald-500" />
              <span>
                <span className="block text-sm font-semibold text-zinc-200">Accept teams automatically</span>
                <span className="block text-xs text-zinc-400">Off: you approve each team. Teams past the cap go on a waitlist either way.</span>
              </span>
            </label>
          </div>
        </Card>

        {error && <p className="text-sm text-red-400">{error}</p>}
        <div className="flex justify-end">
          <Button type="submit" size="lg" isLoading={saving}>
            <Trophy className="w-4 h-4 mr-2" /> Create tournament
          </Button>
        </div>
      </form>
    </div>
  );
}
