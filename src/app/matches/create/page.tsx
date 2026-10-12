"use client";

import React, { useEffect, useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Trophy,
  AlertCircle,
  ArrowLeft,
  Shield,
  MapPin,
  Compass,
  CheckCircle2,
  X,
  Loader2,
  Clock,
  Zap,
  Target,
  Activity,
  Flame,
  Box,
} from "lucide-react";
import { api } from "@/lib/api";
import { Sport, Team, MatchType, Venue, RuleMode } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import InteractiveMap from "@/components/map/InteractiveMap";
import { MapCoordinate, MapMarker } from "@/components/map/types";

function CreateMatchForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialVenueId = searchParams.get("venue_id");

  const { user, isLoading: authLoading } = useAuth();

  const [sports, setSports] = useState<Sport[]>([]);
  const [captainTeams, setCaptainTeams] = useState<Team[]>([]);
  const [availableVenues, setAvailableVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);

  // Form fields
  const [title, setTitle] = useState("");
  const [sportId, setSportId] = useState("");
  const [hostTeamId, setHostTeamId] = useState("");
  const [matchType, setMatchType] = useState<MatchType>("OPEN_COMMUNITY");
  const [matchFormat, setMatchFormat] = useState("T20");
  const [teamSize, setTeamSize] = useState(11);
  const [totalSlots, setTotalSlots] = useState(22);

  // Casual / Standard Rule Mode State
  const [ruleMode, setRuleMode] = useState<RuleMode>("STANDARD");
  const [timeLimitMinutes, setTimeLimitMinutes] = useState<number | "">(60);
  const [customRules, setCustomRules] = useState<{
    preset?: string;
    overs?: number;
    wickets?: number;
    rolling_subs?: boolean;
    no_offside?: boolean;
    last_man_standing?: boolean;
    wide_penalty_runs?: number;
    reball_on_wide?: boolean;
    house_rules?: string[];
  }>({
    rolling_subs: true,
    wide_penalty_runs: 1,
    reball_on_wide: true,
  });

  // Venue & Coordinates
  const [venueId, setVenueId] = useState<string | null>(initialVenueId || null);
  const [venueName, setVenueName] = useState("");
  const [venueAddress, setVenueAddress] = useState("");
  const [city, setCity] = useState("Bengaluru");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  // Map Modal
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [tempPin, setTempPin] = useState<MapCoordinate | null>(null);

  const [scheduledStartTime, setScheduledStartTime] = useState("");
  const [skillLevel, setSkillLevel] = useState("ALL");
  const [rulesOrNotes, setRulesOrNotes] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [fetchedSports, fetchedTeams, fetchedVenues] = await Promise.all([
          api.getSports(),
          api.getTeams(),
          api.getVenues(),
        ]);
        setSports(fetchedSports);
        setAvailableVenues(fetchedVenues);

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

        // If initialVenueId was in URL params, pre-select it
        if (initialVenueId) {
          const matched = fetchedVenues.find((v) => v.id === initialVenueId);
          if (matched) {
            selectVenue(matched);
          } else {
            // Fetch individually if not in list
            try {
              const single = await api.getVenue(initialVenueId);
              selectVenue(single);
            } catch {
              // ignore
            }
          }
        }
      } catch (err) {
        console.error("Failed to load initial data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user?.id, initialVenueId]);

  const selectVenue = (v: Venue) => {
    setVenueId(v.id);
    setVenueName(v.name);
    setVenueAddress(v.address);
    setCity(v.city);
    setLatitude(v.latitude);
    setLongitude(v.longitude);
  };

  const clearVenue = () => {
    setVenueId(null);
    setLatitude(null);
    setLongitude(null);
  };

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

  const mapMarkers: MapMarker[] = useMemo(() => {
    const list: MapMarker[] = availableVenues.map((v) => ({
      id: v.id,
      latitude: v.latitude,
      longitude: v.longitude,
      title: v.name,
      subtitle: `${v.address} • ${v.city}`,
      category: v.supported_sports.includes("Cricket") ? "cricket" : "football",
    }));

    if (tempPin) {
      list.push({
        id: "temp-custom-pin",
        latitude: tempPin.latitude,
        longitude: tempPin.longitude,
        title: "Selected Custom Pin",
        category: "custom",
      });
    }

    return list;
  }, [availableVenues, tempPin]);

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
        venue_id: venueId || undefined,
        venue_name: venueName.trim(),
        venue_address: venueAddress.trim() || undefined,
        city: city.trim() || undefined,
        latitude: latitude !== null ? latitude : undefined,
        longitude: longitude !== null ? longitude : undefined,
        scheduled_start_time: new Date(scheduledStartTime).toISOString(),
        skill_level: skillLevel,
        rule_mode: ruleMode,
        time_limit_minutes: timeLimitMinutes ? Number(timeLimitMinutes) : null,
        custom_rules: ruleMode === "CASUAL" ? customRules : null,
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
          description="Schedule a match, define squad sizes, pick venue from map, and open slots for players."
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

          {/* Sport selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-300">Sport</label>
            <div className="grid grid-cols-2 gap-2">
              {sports.map((sport) => {
                const isSelected = sportId === sport.id;
                return (
                  <button
                    key={sport.id}
                    type="button"
                    onClick={() => handleSportChange(sport.id)}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold border transition-all ${
                      isSelected
                        ? "bg-emerald-500/10 border-emerald-500 text-emerald-400 ring-1 ring-emerald-500/50"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                    }`}
                  >
                    {sport.slug === "cricket" ? (
                      <Target className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Activity className="w-4 h-4 text-emerald-400" />
                    )}
                    <span>{sport.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Match Type */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-300">Match Participation Type</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                {
                  type: "OPEN_COMMUNITY" as MatchType,
                  title: "Open Community",
                  desc: "Individual players discover & claim slots freely",
                },
                {
                  type: "LOOKING_FOR_PLAYERS" as MatchType,
                  title: "Host Squad Needs Players",
                  desc: "Squad hosts & looks for fill-in players",
                },
                {
                  type: "LOOKING_FOR_OPPONENT" as MatchType,
                  title: "Squad Seeks Opponent",
                  desc: "Host team looking for a rival squad to challenge",
                },
              ].map((item) => {
                const isSelected = matchType === item.type;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => setMatchType(item.type)}
                    className={`p-3 text-left rounded-xl border transition-all flex flex-col gap-1 ${
                      isSelected
                        ? "bg-emerald-500/10 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500/50"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                    }`}
                  >
                    <span className="text-xs font-bold text-zinc-200">{item.title}</span>
                    <span className="text-[11px] text-zinc-400 leading-tight">{item.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Host Team (if squad-based) */}
          {matchType !== "OPEN_COMMUNITY" && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-300">Host Team (Optional)</label>
              <select
                value={hostTeamId}
                onChange={(e) => setHostTeamId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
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

          {/* Rule Profile: Standard vs. Casual / Gully / Turf */}
          <div className="space-y-3 p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800">
            <div>
              <label className="text-xs font-bold text-zinc-200">Rule Profile</label>
              <p className="text-[11px] text-zinc-400">
                Choose official regulation standards or flexible local neighborhood rules.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setRuleMode("STANDARD");
                  const isCricket = sports.find((s) => s.id === sportId)?.slug === "cricket";
                  if (isCricket) {
                    setMatchFormat("T20");
                    setTeamSize(11);
                    setTotalSlots(22);
                  } else {
                    setMatchFormat("7-a-side");
                    setTeamSize(7);
                    setTotalSlots(14);
                  }
                  setTimeLimitMinutes(90);
                }}
                className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all ${
                  ruleMode === "STANDARD"
                    ? "bg-emerald-500/10 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500/50"
                    : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                }`}
              >
                <span className="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" /> Standard Regulation
                </span>
                <span className="text-[11px] text-zinc-400 leading-tight">
                  Traditional format, official squad sizes & durations.
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRuleMode("CASUAL");
                  const isCricket = sports.find((s) => s.id === sportId)?.slug === "cricket";
                  if (isCricket) {
                    setMatchFormat("Box Cricket");
                    setTeamSize(5);
                    setTotalSlots(10);
                    setTimeLimitMinutes(45);
                    setCustomRules({
                      preset: "BOX_CRICKET",
                      overs: 6,
                      wickets: 4,
                      wide_penalty_runs: 2,
                      reball_on_wide: false,
                    });
                  } else {
                    setMatchFormat("5-a-side Turf");
                    setTeamSize(5);
                    setTotalSlots(10);
                    setTimeLimitMinutes(30);
                    setCustomRules({
                      preset: "TURF_5V5",
                      rolling_subs: true,
                      no_offside: true,
                    });
                  }
                }}
                className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all ${
                  ruleMode === "CASUAL"
                    ? "bg-emerald-500/10 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500/50"
                    : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                }`}
              >
                <span className="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-400" /> Casual / Turf / Gully
                </span>
                <span className="text-[11px] text-zinc-400 leading-tight">
                  Shorter games, flexible players, time limits & house rules.
                </span>
              </button>
            </div>

            {/* Casual Configuration Sub-panel */}
            {ruleMode === "CASUAL" && (
              <div className="pt-2 border-t border-zinc-800/80 space-y-3">
                {/* Presets */}
                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1.5">
                    Quick Preset Formats
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {sports.find((s) => s.id === sportId)?.slug === "cricket" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setMatchFormat("Box Cricket");
                            setTeamSize(5);
                            setTotalSlots(10);
                            setTimeLimitMinutes(45);
                            setCustomRules((prev) => ({
                              ...prev,
                              preset: "BOX_CRICKET",
                              overs: 6,
                              wickets: 4,
                              wide_penalty_runs: 2,
                              reball_on_wide: false,
                            }));
                          }}
                          className={`p-2 rounded-lg border text-center text-xs transition-colors ${
                            customRules.preset === "BOX_CRICKET"
                              ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold"
                              : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          <span className="inline-flex items-center gap-1">
                            <Box className="w-3 h-3 text-amber-400" /> Box 5v5 (6 Ov)
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMatchFormat("Gully Cricket");
                            setTeamSize(4);
                            setTotalSlots(8);
                            setTimeLimitMinutes(30);
                            setCustomRules((prev) => ({
                              ...prev,
                              preset: "GULLY_CRICKET",
                              overs: 4,
                              wickets: 3,
                              last_man_standing: true,
                              wide_penalty_runs: 1,
                              reball_on_wide: true,
                            }));
                          }}
                          className={`p-2 rounded-lg border text-center text-xs transition-colors ${
                            customRules.preset === "GULLY_CRICKET"
                              ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold"
                              : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          <span className="inline-flex items-center gap-1">
                            <Target className="w-3 h-3 text-amber-400" /> Gully 4v4 (4 Ov)
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMatchFormat("Turf 8-Overs");
                            setTeamSize(6);
                            setTotalSlots(12);
                            setTimeLimitMinutes(60);
                            setCustomRules((prev) => ({
                              ...prev,
                              preset: "TURF_8OV",
                              overs: 8,
                              wickets: 5,
                              wide_penalty_runs: 1,
                              reball_on_wide: true,
                            }));
                          }}
                          className={`p-2 rounded-lg border text-center text-xs transition-colors ${
                            customRules.preset === "TURF_8OV"
                              ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold"
                              : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          <span className="inline-flex items-center gap-1">
                            <Flame className="w-3 h-3 text-amber-400" /> Turf 6v6 (8 Ov)
                          </span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setMatchFormat("5-a-side Turf");
                            setTeamSize(5);
                            setTotalSlots(10);
                            setTimeLimitMinutes(30);
                            setCustomRules((prev) => ({
                              ...prev,
                              preset: "TURF_5V5",
                              rolling_subs: true,
                              no_offside: true,
                            }));
                          }}
                          className={`p-2 rounded-lg border text-center text-xs transition-colors ${
                            customRules.preset === "TURF_5V5"
                              ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold"
                              : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          <span className="inline-flex items-center gap-1">
                            <Activity className="w-3 h-3 text-emerald-400" /> 5v5 Turf (30m)
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMatchFormat("3v3 Cage");
                            setTeamSize(3);
                            setTotalSlots(6);
                            setTimeLimitMinutes(20);
                            setCustomRules((prev) => ({
                              ...prev,
                              preset: "CAGE_3V3",
                              rolling_subs: true,
                            }));
                          }}
                          className={`p-2 rounded-lg border text-center text-xs transition-colors ${
                            customRules.preset === "CAGE_3V3"
                              ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold"
                              : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          <span className="inline-flex items-center gap-1">
                            <Flame className="w-3 h-3 text-amber-400" /> 3v3 Sprint (20m)
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMatchFormat("7-a-side");
                            setTeamSize(7);
                            setTotalSlots(14);
                            setTimeLimitMinutes(45);
                            setCustomRules((prev) => ({
                              ...prev,
                              preset: "NEIGHBORHOOD_7S",
                              rolling_subs: true,
                              no_offside: true,
                            }));
                          }}
                          className={`p-2 rounded-lg border text-center text-xs transition-colors ${
                            customRules.preset === "NEIGHBORHOOD_7S"
                              ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold"
                              : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          <span className="inline-flex items-center gap-1">
                            <Activity className="w-3 h-3 text-emerald-400" /> 7v7 Game (45m)
                          </span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Time Limit / Duration */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                    <Clock className="w-3 h-3 text-emerald-400" /> Match Time Limit / Running Clock
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {[20, 30, 45, 60, 90].map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setTimeLimitMinutes(mins)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                          timeLimitMinutes === mins
                            ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold"
                            : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                        }`}
                      >
                        {mins} mins
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setTimeLimitMinutes("")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                        timeLimitMinutes === ""
                          ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                      }`}
                    >
                      No Limit
                    </button>
                  </div>
                </div>

                {/* House Rules Checkboxes */}
                <div className="pt-2 border-t border-zinc-800 space-y-2">
                  <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                    House Rules & Extras
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-300">
                    {sports.find((s) => s.id === sportId)?.slug === "cricket" ? (
                      <>
                        <label className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900 border border-zinc-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(customRules.last_man_standing)}
                            onChange={(e) =>
                              setCustomRules((prev) => ({
                                ...prev,
                                last_man_standing: e.target.checked,
                              }))
                            }
                            className="rounded border-zinc-700 text-emerald-500 focus:ring-emerald-500"
                          />
                          <span>Last Man Stands</span>
                        </label>
                        <label className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900 border border-zinc-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={customRules.wide_penalty_runs === 2 && !customRules.reball_on_wide}
                            onChange={(e) =>
                              setCustomRules((prev) => ({
                                ...prev,
                                wide_penalty_runs: e.target.checked ? 2 : 1,
                                reball_on_wide: !e.target.checked,
                              }))
                            }
                            className="rounded border-zinc-700 text-emerald-500 focus:ring-emerald-500"
                          />
                          <span>Wide = 2 runs (No Re-ball)</span>
                        </label>
                      </>
                    ) : (
                      <>
                        <label className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900 border border-zinc-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(customRules.rolling_subs)}
                            onChange={(e) =>
                              setCustomRules((prev) => ({
                                ...prev,
                                rolling_subs: e.target.checked,
                              }))
                            }
                            className="rounded border-zinc-700 text-emerald-500 focus:ring-emerald-500"
                          />
                          <span>Rolling Substitutions</span>
                        </label>
                        <label className="flex items-center gap-2 p-2 rounded-lg bg-zinc-900 border border-zinc-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(customRules.no_offside)}
                            onChange={(e) =>
                              setCustomRules((prev) => ({
                                ...prev,
                                no_offside: e.target.checked,
                              }))
                            }
                            className="rounded border-zinc-700 text-emerald-500 focus:ring-emerald-500"
                          />
                          <span>No Offside Rule</span>
                        </label>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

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

          {/* Venue & Location Header with Map Picker Trigger */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                Venue & Location
              </label>
              <button
                type="button"
                onClick={() => setIsMapModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-600/30 transition-colors"
              >
                <Compass className="w-3.5 h-3.5" />
                Select Ground from Map
              </button>
            </div>

            {venueId && (
              <div className="mb-3 p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-800 text-xs flex items-center justify-between text-emerald-300">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  Linked Ground: <strong>{venueName}</strong>
                  {latitude && longitude && (
                    <span className="text-[10px] text-emerald-400/80">
                      ({latitude.toFixed(4)}, {longitude.toFixed(4)})
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={clearVenue}
                  className="text-zinc-400 hover:text-zinc-200 text-[11px] underline"
                >
                  Clear link
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Venue Name *"
                placeholder="e.g. Kanteerava Outdoor Stadium / Turf Central"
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

            <div className="mt-3">
              <Input
                label="Street Address / Ground Directions"
                placeholder="e.g. Kasturba Road, Sampangi Rama Nagara"
                value={venueAddress}
                onChange={(e) => setVenueAddress(e.target.value)}
              />
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Date & Start Time *"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
              >
                <option value="ALL">All Levels Welcome</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Competitive / Advanced</option>
              </select>
            </div>
          </div>

          {/* Rules / Notes */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-300">Match Rules & Notes</label>
            <textarea
              rows={3}
              placeholder="e.g. White kit required, plastic ball cricket, bring personal water bottles..."
              value={rulesOrNotes}
              onChange={(e) => setRulesOrNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="pt-2">
            <Button type="submit" variant="primary" className="w-full" disabled={saving}>
              {saving ? "Scheduling Match..." : "Publish Sports Match"}
            </Button>
          </div>
        </form>
      </Card>

      {/* Ground Map Picker Modal */}
      {isMapModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-2xl w-full p-5 shadow-2xl relative flex flex-col gap-4 max-h-[90vh]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                  <Compass className="w-5 h-5 text-emerald-400" />
                  Select Sports Ground or Drop Custom Pin
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Click a ground pin or click anywhere on the map to set custom coordinates
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMapModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Map Container */}
            <InteractiveMap
              center={
                latitude && longitude
                  ? { latitude, longitude }
                  : { latitude: 12.9716, longitude: 77.5946 }
              }
              zoom={13}
              markers={mapMarkers}
              selectedMarkerId={venueId}
              onMarkerSelect={(marker) => {
                const matched = availableVenues.find((v) => v.id === marker.id);
                if (matched) {
                  selectVenue(matched);
                  setIsMapModalOpen(false);
                }
              }}
              onMapClick={(coord) => {
                setTempPin(coord);
                setVenueId(null);
                setLatitude(coord.latitude);
                setLongitude(coord.longitude);
                if (!venueName) {
                  setVenueName("Custom Sports Ground");
                }
              }}
              className="h-[320px] w-full rounded-2xl"
            />

            {/* Quick Pick Grounds List */}
            <div className="flex flex-col gap-1.5 overflow-y-auto max-h-[160px] pr-1">
              <span className="text-[11px] font-bold uppercase text-zinc-500">
                Known Local Grounds ({availableVenues.length})
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {availableVenues.slice(0, 8).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      selectVenue(v);
                      setIsMapModalOpen(false);
                    }}
                    className={`p-2.5 text-left rounded-xl border text-xs transition-colors flex items-start justify-between ${
                      venueId === v.id
                        ? "bg-emerald-950/40 border-emerald-500 text-emerald-300"
                        : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700"
                    }`}
                  >
                    <div>
                      <p className="font-bold line-clamp-1">{v.name}</p>
                      <p className="text-[10px] text-zinc-500 line-clamp-1">{v.city}</p>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-semibold shrink-0">
                      Pick →
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
              <span className="text-xs text-zinc-400">
                {tempPin
                  ? `Custom Pin: ${tempPin.latitude.toFixed(4)}, ${tempPin.longitude.toFixed(4)}`
                  : venueId
                  ? `Ground: ${venueName}`
                  : "No pin dropped"}
              </span>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsMapModalOpen(false)}
                >
                  Close
                </Button>
                {tempPin && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setIsMapModalOpen(false)}
                  >
                    Confirm Custom Pin
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CreateMatchPage() {
  return (
    <Suspense fallback={<LoadingSpinner message="Loading match organizer..." className="py-20" />}>
      <CreateMatchForm />
    </Suspense>
  );
}
