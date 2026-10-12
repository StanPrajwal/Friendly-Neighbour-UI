"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  User as UserIcon,
  MapPin,
  CheckCircle,
  AlertCircle,
  Save,
  Trophy,
  Activity,
  Sparkles,
  Mail,
  Users,
  XCircle,
  Calendar,
  History,
  TrendingUp,
  ArrowRight,
  Target,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import {
  Sport,
  SkillLevel,
  PlayerSportPreference,
  TeamInvitation,
  TeamMembershipRequest,
  PlayerCareerStats,
  PlayerMatchHistoryItem,
} from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";

const CRICKET_POSITIONS = ["Top-Order Batsman", "Middle-Order Batsman", "All-Rounder", "Fast Bowler", "Spin Bowler", "Wicketkeeper"];
const FOOTBALL_POSITIONS = ["Striker", "Winger", "Attacking Midfielder", "Central Midfielder", "Center Back", "Full Back", "Goalkeeper"];

export default function ProfilePage() {
  const { user, profile, isLoading: authLoading, refreshProfile } = useAuth();

  const [activeTab, setActiveTab] = useState<"profile" | "stats" | "history">("profile");

  const [sports, setSports] = useState<Sport[]>([]);
  const [loadingSports, setLoadingSports] = useState(true);

  // Form states
  const [bio, setBio] = useState("");
  const [city, setCity] = useState("");
  const [preferredSide, setPreferredSide] = useState("Right");
  
  // Sports preferences map: sportId -> { skill_level, primary_position }
  const [sportPrefs, setSportPrefs] = useState<
    Record<string, { enabled: boolean; skill_level: SkillLevel; primary_position: string }>
  >({});

  // Team Invitations & Requests
  const [myInvitations, setMyInvitations] = useState<TeamInvitation[]>([]);
  const [myRequests, setMyRequests] = useState<TeamMembershipRequest[]>([]);

  // Career Statistics & Match History
  const [careerStats, setCareerStats] = useState<PlayerCareerStats | null>(null);
  const [matchHistory, setMatchHistory] = useState<PlayerMatchHistoryItem[]>([]);
  const [loadingStats, setLoadingStats] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadUserTeamsData = async () => {
    if (!user) return;
    try {
      const [invites, reqs] = await Promise.all([
        api.getMyInvitations(),
        api.getMyJoinRequests(),
      ]);
      setMyInvitations(invites);
      setMyRequests(reqs);
    } catch (e) {
      console.error("Failed to load user invitations/requests", e);
    }
  };

  const loadStatsAndHistory = async () => {
    if (!user) return;
    setLoadingStats(true);
    setLoadingHistory(true);
    try {
      const [stats, history] = await Promise.all([
        api.getUserCareerStats(user.id),
        api.getUserMatchHistory(user.id),
      ]);
      setCareerStats(stats);
      setMatchHistory(history);
    } catch (e) {
      console.error("Failed to load user stats and history", e);
    } finally {
      setLoadingStats(false);
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    async function loadSports() {
      try {
        const fetched = await api.getSports();
        setSports(fetched);
      } catch (e) {
        console.error("Failed to load sports", e);
      } finally {
        setLoadingSports(false);
      }
    }
    loadSports();
    loadUserTeamsData();
    loadStatsAndHistory();
  }, [user?.id]);

  useEffect(() => {
    if (profile) {
      setBio(profile.bio || "");
      setCity(profile.city || "");
      setPreferredSide(profile.preferred_side || "Right");

      // Initialize sports map from saved preferences
      const prefMap: Record<string, { enabled: boolean; skill_level: SkillLevel; primary_position: string }> = {};
      profile.sport_preferences.forEach((sp) => {
        prefMap[sp.sport_id] = {
          enabled: true,
          skill_level: sp.skill_level,
          primary_position: sp.primary_position || "",
        };
      });
      setSportPrefs(prefMap);
    }
  }, [profile]);

  if (authLoading || loadingSports) {
    return <LoadingSpinner message="Loading your athlete profile..." className="py-20" />;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-12">
        <EmptyState
          icon={UserIcon}
          title="Sign in to view your profile"
          description="Access your community stats, selected sports, and skill preferences by logging into your account."
          actionText="Go to Login"
          onAction={() => (window.location.href = "/login")}
        />
      </div>
    );
  }

  const handleToggleSport = (sportId: string, defaultPos: string) => {
    setSportPrefs((prev) => {
      const current = prev[sportId];
      if (current && current.enabled) {
        return {
          ...prev,
          [sportId]: { ...current, enabled: false },
        };
      } else {
        return {
          ...prev,
          [sportId]: {
            enabled: true,
            skill_level: current?.skill_level || "INTERMEDIATE",
            primary_position: current?.primary_position || defaultPos,
          },
        };
      }
    });
  };

  const handleSkillChange = (sportId: string, level: SkillLevel) => {
    setSportPrefs((prev) => ({
      ...prev,
      [sportId]: {
        ...prev[sportId],
        skill_level: level,
      },
    }));
  };

  const handlePositionChange = (sportId: string, pos: string) => {
    setSportPrefs((prev) => ({
      ...prev,
      [sportId]: {
        ...prev[sportId],
        primary_position: pos,
      },
    }));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);
    setErrorMessage(null);

    try {
      const formattedPrefs = Object.entries(sportPrefs)
        .filter(([, val]) => val.enabled)
        .map(([sport_id, val]) => ({
          sport_id,
          skill_level: val.skill_level,
          primary_position: val.primary_position,
        }));

      await api.updateProfile({
        bio,
        city,
        preferred_side: preferredSide,
        sport_preferences: formattedPrefs,
      });

      await refreshProfile();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setErrorMessage(e.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleRespondToInvite = async (invitationId: string, status: "ACCEPTED" | "REJECTED") => {
    try {
      await api.respondToInvitation(invitationId, status);
      await loadUserTeamsData();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (e: unknown) {
      const err = e as { message?: string };
      setErrorMessage(err.message || "Failed to update invitation.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header Profile Summary */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 p-6 rounded-2xl bg-zinc-900 border border-zinc-800">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-3xl font-black text-zinc-950 shadow-md">
          {user.full_name.charAt(0)}
        </div>
        <div className="flex-1 text-center sm:text-left space-y-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-zinc-100">{user.full_name}</h1>
            <Badge variant={user.role === "CAPTAIN" ? "captain" : "player"}>
              {user.role}
            </Badge>
          </div>
          <p className="text-xs text-zinc-400">{user.email}</p>
          <div className="flex items-center justify-center sm:justify-start gap-3 pt-1 text-xs text-zinc-400">
            {city && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-zinc-500" /> {city}
              </span>
            )}
            <span className="text-zinc-600">•</span>
            <span>Prefers: {preferredSide}</span>
          </div>
        </div>
      </div>

      {/* Team Invitations Received */}
      {myInvitations.filter((i) => i.status === "PENDING").length > 0 && (
        <Card className="border-indigo-900/60 bg-indigo-950/20">
          <CardHeader
            title="Team Invitations Received"
            description="You have been invited by team captains to join their squad."
          />
          <div className="space-y-3">
            {myInvitations
              .filter((i) => i.status === "PENDING")
              .map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900 border border-zinc-800"
                >
                  <div>
                    <h4 className="font-bold text-sm text-zinc-100">
                      {inv.team?.name || "Sports Team"}
                    </h4>
                    {inv.message && (
                      <p className="text-xs text-zinc-400 italic mt-0.5">&ldquo;{inv.message}&rdquo;</p>
                    )}
                    <span className="text-[11px] text-zinc-500">
                      Invited by {inv.inviter?.full_name || "Captain"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => handleRespondToInvite(inv.id, "ACCEPTED")}
                    >
                      <CheckCircle className="w-3.5 h-3.5 mr-1" /> Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleRespondToInvite(inv.id, "REJECTED")}
                    >
                      <XCircle className="w-3.5 h-3.5 mr-1" /> Decline
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        </Card>
      )}

      {saveSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>Profile and sport preferences updated successfully!</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-zinc-800 space-x-2">
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "profile"
              ? "border-emerald-500 text-emerald-400"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <UserIcon className="w-4 h-4" /> Profile & Preferences
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("stats")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "stats"
              ? "border-emerald-500 text-emerald-400"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <TrendingUp className="w-4 h-4" /> Career Stats
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "history"
              ? "border-emerald-500 text-emerald-400"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <History className="w-4 h-4" /> Match History ({matchHistory.length})
        </button>
      </div>

      {/* Tab 1: Profile & Preferences */}
      {activeTab === "profile" && (
        <form onSubmit={handleSaveProfile} className="space-y-6">
          {/* Basic Details Card */}
          <Card>
            <CardHeader
              title="General Information"
              description="Manage your bio, location, and dominant playing side."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="City / Neighborhood"
                placeholder="e.g. Indiranagar, Bengaluru"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-300">Dominant Side</label>
                <select
                  value={preferredSide}
                  onChange={(e) => setPreferredSide(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="Right">Right (Right-handed / Right-footed)</option>
                  <option value="Left">Left (Left-handed / Left-footed)</option>
                  <option value="Ambidextrous">Ambidextrous / Both</option>
                </select>
              </div>

              <div className="sm:col-span-2 flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-300">Player Bio</label>
                <textarea
                  rows={3}
                  placeholder="Share your playing experience, favorite format, or team playstyle..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
          </Card>

          {/* Sports & Skill Preferences Card */}
          <Card>
            <CardHeader
              title="Sport Preferences & Skill Levels"
              description="Select which sports you play, your skill tier, and preferred field positions."
            />

            <div className="space-y-4">
              {sports.map((sport) => {
                const isCricket = sport.slug === "cricket";
                const pref = sportPrefs[sport.id];
                const isEnabled = pref?.enabled ?? false;
                const positions = isCricket ? CRICKET_POSITIONS : FOOTBALL_POSITIONS;

                return (
                  <div
                    key={sport.id}
                    className={`p-4 rounded-xl border transition-all ${
                      isEnabled
                        ? "bg-zinc-900/90 border-zinc-700"
                        : "bg-zinc-950/40 border-zinc-800/80 opacity-70"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">
                          {isCricket ? (
                            <Target className="w-4 h-4 text-amber-400" />
                          ) : (
                            <Activity className="w-4 h-4 text-emerald-400" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-semibold text-zinc-200 text-sm">{sport.name}</h4>
                          <p className="text-xs text-zinc-400">{sport.description}</p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant={isEnabled ? "primary" : "outline"}
                        size="sm"
                        onClick={() => handleToggleSport(sport.id, positions[0])}
                      >
                        {isEnabled ? "Enabled" : "Add Sport"}
                      </Button>
                    </div>

                    {isEnabled && (
                      <div className="mt-4 pt-4 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Skill Tier */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-zinc-300">Skill Level</label>
                          <div className="grid grid-cols-3 gap-1.5">
                            {(["BEGINNER", "INTERMEDIATE", "ADVANCED"] as SkillLevel[]).map((level) => (
                              <button
                                key={level}
                                type="button"
                                onClick={() => handleSkillChange(sport.id, level)}
                                className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all ${
                                  pref.skill_level === level
                                    ? level === "ADVANCED"
                                      ? "bg-rose-500/20 border-rose-500 text-rose-300"
                                      : level === "INTERMEDIATE"
                                      ? "bg-purple-500/20 border-purple-500 text-purple-300"
                                      : "bg-blue-500/20 border-blue-500 text-blue-300"
                                    : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                                }`}
                              >
                                {level.charAt(0) + level.slice(1).toLowerCase()}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Primary Position */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-zinc-300">Primary Position</label>
                          <select
                            value={pref.primary_position}
                            onChange={(e) => handlePositionChange(sport.id, e.target.value)}
                            className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          >
                            {positions.map((pos) => (
                              <option key={pos} value={pos}>
                                {pos}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Action Button */}
          <div className="flex justify-end">
            <Button type="submit" size="lg" isLoading={saving} className="w-full sm:w-auto">
              <Save className="w-4 h-4 mr-2" /> Save Profile Preferences
            </Button>
          </div>
        </form>
      )}

      {/* Tab 2: Career Statistics */}
      {activeTab === "stats" && (
        <div className="space-y-6">
          {loadingStats ? (
            <LoadingSpinner message="Calculating verified match statistics..." className="py-12" />
          ) : (
            <>
              {/* Cricket Stats Card */}
              <Card>
                <CardHeader
                  title="Cricket Career Statistics"
                  description="Aggregated performance figures across all completed friendly cricket matches."
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black text-zinc-100">
                      {careerStats?.cricket.matches_played || 0}
                    </span>
                    <span className="text-xs text-zinc-400 mt-1">Matches Played</span>
                  </div>
                  <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black text-emerald-400">
                      {careerStats?.cricket.total_runs || 0}
                    </span>
                    <span className="text-xs text-zinc-400 mt-1">Runs Scored</span>
                  </div>
                  <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black text-amber-400">
                      {careerStats?.cricket.strike_rate?.toFixed(1) || "0.0"}
                    </span>
                    <span className="text-xs text-zinc-400 mt-1">Strike Rate</span>
                  </div>
                  <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black text-rose-400">
                      {careerStats?.cricket.wickets_taken || 0}
                    </span>
                    <span className="text-xs text-zinc-400 mt-1">Wickets Taken</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-zinc-800 text-center">
                  <div>
                    <span className="text-lg font-bold text-zinc-200">
                      {careerStats?.cricket.balls_faced || 0}
                    </span>
                    <p className="text-[11px] text-zinc-400">Balls Faced</p>
                  </div>
                  <div>
                    <span className="text-lg font-bold text-zinc-200">
                      {careerStats?.cricket.overs_bowled || 0}
                    </span>
                    <p className="text-[11px] text-zinc-400">Overs Bowled</p>
                  </div>
                  <div>
                    <span className="text-lg font-bold text-zinc-200">
                      {careerStats?.cricket.bowling_economy?.toFixed(2) || "0.00"}
                    </span>
                    <p className="text-[11px] text-zinc-400">Economy Rate</p>
                  </div>
                </div>
              </Card>

              {/* Football Stats Card */}
              <Card>
                <CardHeader
                  title="Football Career Statistics"
                  description="Aggregated match records across all completed football fixtures."
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black text-zinc-100">
                      {careerStats?.football.matches_played || 0}
                    </span>
                    <span className="text-xs text-zinc-400 mt-1">Matches Played</span>
                  </div>
                  <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black text-emerald-400">
                      {careerStats?.football.goals || 0}
                    </span>
                    <span className="text-xs text-zinc-400 mt-1">Goals Scored</span>
                  </div>
                  <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black text-yellow-400">
                      {careerStats?.football.yellow_cards || 0}
                    </span>
                    <span className="text-xs text-zinc-400 mt-1">Yellow Cards</span>
                  </div>
                  <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black text-red-500">
                      {careerStats?.football.red_cards || 0}
                    </span>
                    <span className="text-xs text-zinc-400 mt-1">Red Cards</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-zinc-800 text-center">
                  <span className="text-lg font-bold text-zinc-200">
                    {careerStats?.football.substitutions_in || 0}
                  </span>
                  <p className="text-[11px] text-zinc-400">Substitutions Recorded</p>
                </div>
              </Card>

              {/* Verified stats badge note */}
              <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Statistics are calculated strictly from official completed games. Cancelled matches are never counted toward records.
                </span>
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab 3: Match History */}
      {activeTab === "history" && (
        <div className="space-y-4">
          {loadingHistory ? (
            <LoadingSpinner message="Retrieving match participation records..." className="py-12" />
          ) : matchHistory.length === 0 ? (
            <EmptyState
              icon={History}
              title="No Match History Found"
              description="You have not participated in any completed or scheduled matches yet."
              actionText="Browse Matches"
              onAction={() => (window.location.href = "/matches")}
            />
          ) : (
            <div className="space-y-3">
              {matchHistory.map((m) => {
                const isCricket = m.sport_slug === "cricket";
                const isCancelled = m.status === "CANCELLED";

                return (
                  <div
                    key={m.match_id}
                    className={`p-4 rounded-xl border transition-all ${
                      isCancelled
                        ? "bg-zinc-950/40 border-zinc-800/60 opacity-80"
                        : "bg-zinc-900 border-zinc-800 hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          {isCricket ? (
                            <Target className="w-4 h-4 text-amber-400" />
                          ) : (
                            <Activity className="w-4 h-4 text-emerald-400" />
                          )}
                          <span className="font-bold text-sm text-zinc-100">{m.title}</span>
                          <Badge variant={isCancelled ? "neutral" : "football"}>
                            {m.status}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                          {m.venue_name && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-zinc-500" /> {m.venue_name}
                            </span>
                          )}
                          <span>•</span>
                          <span>{new Date(m.scheduled_start_time).toLocaleDateString()}</span>
                          {m.match_format && (
                            <>
                              <span>•</span>
                              <span className="text-zinc-300 font-medium">
                                {m.match_format}
                              </span>
                            </>
                          )}
                        </div>
                        {m.score_summary && (
                          <p className="text-xs text-zinc-300">
                            Score: {m.score_summary}
                          </p>
                        )}
                        {m.final_result && (
                          <p className="text-xs font-semibold text-emerald-400 mt-1">
                            Result: {m.final_result}
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 flex items-center">
                        <Link
                          href={`/matches/${m.match_id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200 transition-colors"
                        >
                          View Scorecard <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
