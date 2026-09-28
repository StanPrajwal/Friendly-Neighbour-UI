"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trophy, AlertCircle, ArrowLeft, Plus, Shield } from "lucide-react";
import { api } from "@/lib/api";
import { Sport, Team, MatchType } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export default function CreateMatchPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [sports, setSports] = useState<Sport[]>([]);
  const [captainTeams, setCaptainTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);

  // Form fields
  const [title, setTitle] = useState("");
  const [sportId, setSportId] = useState("");
  const [hostTeamId, setHostTeamId] = useState("");
  const [matchType, setMatchType] = useState<MatchType>("OPEN_COMMUNITY");
  const [matchFormat, setMatchFormat] = useState("T20");
  const [teamSize, setTeamSize] = useState(11);
  const [totalSlots, setTotalSlots] = useState(22);
  const [venueName, setVenueName] = useState("");
  const [venueAddress, setVenueAddress] = useState("");
  const [city, setCity] = useState("");
  const [scheduledStartTime, setScheduledStartTime] = useState("");
  const [skillLevel, setSkillLevel] = useState("ALL");
  const [rulesOrNotes, setRulesOrNotes] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [fetchedSports, fetchedTeams] = await Promise.all([
          api.getSports(),
          api.getTeams(),
        ]);
        setSports(fetchedSports);
        if (fetchedSports.length > 0) {
          setSportId(fetchedSports[0].id);
        }

        if (user) {
          const myTeams = fetchedTeams.filter((t) => t.captain_id === user.id);
          setCaptainTeams(myTeams);
          if (myTeams.length > 0) {
            setHostTeamId(myTeams[0].id);
          }
        }
      } catch (err) {
        console.error("Failed to load initial data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user?.id]);

  // Adjust defaults when sport changes
  const handleSportChange = (sId: string) => {
    setSportId(sId);
    const chosen = sports.find((s) => s.id === sId);
    if (chosen?.slug === "cricket") {
      setMatchFormat("T20");
      setTeamSize(11);
      setTotalSlots(22);
    } else {
      setMatchFormat("7-a-side");
      setTeamSize(7);
      setTotalSlots(14);
    }
  };

  if (authLoading || loading) {
    return <LoadingSpinner message="Preparing match organizer..." className="py-20" />;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-12">
        <EmptyState
          icon={Trophy}
          title="Sign in to Organize Matches"
          description="Log into your account to schedule sports fixtures for your squad."
          actionText="Sign In"
          onAction={() => (window.location.href = "/login")}
        />
      </div>
    );
  }

  if (user.role !== "CAPTAIN" && user.role !== "ADMIN" && captainTeams.length === 0) {
    return (
      <div className="max-w-md mx-auto py-12">
        <EmptyState
          icon={Shield}
          title="Captain Permissions Required"
          description="Only designated team captains can organize and publish sports matches. Create a squad first to become Captain."
          actionText="Found a Team"
          onAction={() => (window.location.href = "/teams/create")}
        />
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !venueName.trim() || !scheduledStartTime) {
      setError("Please complete all required fields (title, venue, start time).");
      return;
    }

    setSaving(true);
    try {
      const match = await api.createMatch({
        title: title.trim(),
        sport_id: sportId,
        host_team_id: hostTeamId || undefined,
        match_type: matchType,
        match_format: matchFormat,
        team_size: Number(teamSize),
        total_slots: Number(totalSlots),
        venue_name: venueName.trim(),
        venue_address: venueAddress.trim() || undefined,
        city: city.trim() || undefined,
        scheduled_start_time: new Date(scheduledStartTime).toISOString(),
        skill_level: skillLevel,
        rules_or_notes: rulesOrNotes.trim() || undefined,
      });

      router.push(`/matches/${match.id}`);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || "Failed to create match. Please verify parameters.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <Link
        href="/matches"
        className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Matches
      </Link>

      <Card>
        <CardHeader
          title="Organize a Sports Match"
          description="Schedule a match, define squad sizes, pick venue, and open slots for players."
        />

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Match Title"
            placeholder="e.g. Sunday Morning Derby / Box Cricket Clash"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          {/* Sport Picker */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Sport</label>
            <div className="grid grid-cols-2 gap-3">
              {sports.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSportChange(s.id)}
                  className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                    sportId === s.id
                      ? s.slug === "cricket"
                        ? "bg-amber-950/40 border-amber-500 text-amber-200"
                        : "bg-emerald-950/40 border-emerald-500 text-emerald-200"
                      : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                  }`}
                >
                  <span className="text-2xl">{s.slug === "cricket" ? "🏏" : "⚽"}</span>
                  <div className="text-left">
                    <div className="text-xs font-bold">{s.name}</div>
                    <span className="text-[10px] text-zinc-400">Standard Rules</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Match Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Match Type</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "OPEN_COMMUNITY", label: "Open Match", desc: "Anyone joins slots" },
                { id: "LOOKING_FOR_PLAYERS", label: "Need Players", desc: "Team recruiting" },
                { id: "LOOKING_FOR_OPPONENT", label: "Challenge", desc: "Challenge teams" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMatchType(t.id as MatchType)}
                  className={`p-2.5 rounded-xl border text-left flex flex-col gap-0.5 transition-all ${
                    matchType === t.id
                      ? "bg-emerald-950/40 border-emerald-500 text-emerald-200"
                      : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                  }`}
                >
                  <span className="text-xs font-bold">{t.label}</span>
                  <span className="text-[10px] text-zinc-400">{t.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Host Team (if captaining) */}
          {captainTeams.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-300">Host Team (Optional)</label>
              <select
                value={hostTeamId}
                onChange={(e) => setHostTeamId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="">-- No Team (Open Individual Match) --</option>
                {captainTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.city || "No City"})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Format and Sizes */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Format"
              placeholder="e.g. T20 / 7s"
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
              label="Total Slots"
              type="number"
              min={2}
              max={50}
              value={totalSlots}
              onChange={(e) => setTotalSlots(Number(e.target.value))}
              required
            />
          </div>

          {/* Venue & Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Venue Name"
              placeholder="e.g. Play Arena / Turf Central"
              value={venueName}
              onChange={(e) => setVenueName(e.target.value)}
              required
            />
            <Input
              label="City / Area"
              placeholder="e.g. Bengaluru"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <Input
            label="Street Address / Ground Directions"
            placeholder="e.g. Sarjapur Main Road, behind Carmelaram Station"
            value={venueAddress}
            onChange={(e) => setVenueAddress(e.target.value)}
          />

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Date & Start Time"
              type="datetime-local"
              value={scheduledStartTime}
              onChange={(e) => setScheduledStartTime(e.target.value)}
              required
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-300">Skill Level</label>
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="ALL">All Skill Levels</option>
                <option value="BEGINNER">Beginner Friendly</option>
                <option value="INTERMEDIATE">Intermediate Competitive</option>
                <option value="ADVANCED">Advanced Tournament</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-300">Rules, Notes & Equipment</label>
            <textarea
              rows={3}
              placeholder="e.g. Bring your own studs/turf shoes. Tennis ball provided. 15 overs per side."
              value={rulesOrNotes}
              onChange={(e) => setRulesOrNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <Button type="submit" size="lg" isLoading={saving} className="w-full mt-4">
            <Plus className="w-4 h-4 mr-2" /> Publish Match & Open Slots
          </Button>
        </form>
      </Card>
    </div>
  );
}
