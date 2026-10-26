"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Trophy,
  Plus,
  Search,
  MapPin,
  Calendar,
  Users,
  Clock,
  ArrowRight,
  Filter,
  Target,
  Activity,
  Flame,
} from "lucide-react";
import { api } from "@/lib/api";
import { Match, Sport } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { MatchRequestsInbox } from "@/components/players/MatchRequestsInbox";

export default function MatchesPage() {
  const { user } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedSportId, setSelectedSportId] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [selectedRuleMode, setSelectedRuleMode] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [availableSlotsOnly, setAvailableSlotsOnly] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [fetchedSports, fetchedMatches] = await Promise.all([
          api.getSports(),
          api.getMatches(),
        ]);
        setSports(fetchedSports);
        setMatches(fetchedMatches);
      } catch (err) {
        console.error("Failed to load matches", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const filtered = await api.getMatches({
        sport_id: selectedSportId || undefined,
        match_type: selectedType || undefined,
        rule_mode: selectedRuleMode || undefined,
        city: cityFilter || undefined,
        search: searchTerm || undefined,
        available_slots_only: availableSlotsOnly || undefined,
      });
      setMatches(filtered);
    } catch (err) {
      console.error("Failed to filter matches", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch();
  }, [selectedSportId, selectedType, selectedRuleMode, availableSlotsOnly]);

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-100 tracking-tight">
            Upcoming Matches
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Discover neighborhood Cricket and Football fixtures or organize a match as Captain.
          </p>
        </div>

        <Link href="/matches/create">
          <Button size="md" className="shadow-lg shadow-emerald-950/40">
            <Plus className="w-4 h-4 mr-1.5" /> Organize Match
          </Button>
        </Link>
      </div>

      <MatchRequestsInbox />

      {/* Filter and Search Bar */}
      <Card className="p-4 sm:p-5">
        <form onSubmit={handleSearch} className="space-y-4">
          {/* Sports Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSportId("")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                selectedSportId === ""
                  ? "bg-zinc-100 text-zinc-900 border-zinc-100 shadow-sm"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              All Sports
            </button>
            {sports.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSportId(s.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                  selectedSportId === s.id
                    ? s.slug === "cricket"
                      ? "bg-amber-500/20 border-amber-500 text-amber-300"
                      : "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                    : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {s.slug === "cricket" ? (
                  <Target className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                )}
                {s.name}
              </button>
            ))}

            <span className="text-zinc-700 mx-1">|</span>

            {/* Match Type Pills */}
            <button
              type="button"
              onClick={() => setSelectedType("")}
              className={`px-3 py-1 rounded-xl text-xs font-medium border transition-all ${
                selectedType === ""
                  ? "bg-zinc-800 border-zinc-700 text-zinc-100"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              All Types
            </button>
            <button
              type="button"
              onClick={() => setSelectedType("OPEN_COMMUNITY")}
              className={`px-3 py-1 rounded-xl text-xs font-medium border transition-all ${
                selectedType === "OPEN_COMMUNITY"
                  ? "bg-indigo-950/60 border-indigo-500 text-indigo-300"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Open Match
            </button>
            <button
              type="button"
              onClick={() => setSelectedType("LOOKING_FOR_PLAYERS")}
              className={`px-3 py-1 rounded-xl text-xs font-medium border transition-all ${
                selectedType === "LOOKING_FOR_PLAYERS"
                  ? "bg-emerald-950/60 border-emerald-500 text-emerald-300"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Need Players
            </button>
            <button
              type="button"
              onClick={() => setSelectedType("LOOKING_FOR_OPPONENT")}
              className={`px-3 py-1 rounded-xl text-xs font-medium border transition-all ${
                selectedType === "LOOKING_FOR_OPPONENT"
                  ? "bg-amber-950/60 border-amber-500 text-amber-300"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Need Opponent
            </button>

            <span className="text-zinc-700 mx-1">|</span>

            {/* Rule Mode Pills */}
            <button
              type="button"
              onClick={() => setSelectedRuleMode("")}
              className={`px-3 py-1 rounded-xl text-xs font-medium border transition-all ${
                selectedRuleMode === ""
                  ? "bg-zinc-800 border-zinc-700 text-zinc-100"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              All Rules
            </button>
            <button
              type="button"
              onClick={() => setSelectedRuleMode("CASUAL")}
              className={`px-3 py-1 rounded-xl text-xs font-medium border transition-all ${
                selectedRuleMode === "CASUAL"
                  ? "bg-purple-950/60 border-purple-500 text-purple-300"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-400" /> Casual / Turf
            </button>
            <button
              type="button"
              onClick={() => setSelectedRuleMode("STANDARD")}
              className={`px-3 py-1 rounded-xl text-xs font-medium border transition-all inline-flex items-center gap-1.5 ${
                selectedRuleMode === "STANDARD"
                  ? "bg-zinc-800 border-zinc-600 text-zinc-200"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Trophy className="w-3 h-3 text-amber-400" /> Standard
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
            <div className="sm:col-span-5">
              <Input
                placeholder="Search venue or match title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="sm:col-span-4">
              <Input
                placeholder="Filter by City / Area..."
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
              />
            </div>
            <div className="sm:col-span-3 flex items-center gap-2">
              <Button type="submit" variant="secondary" className="w-full">
                <Search className="w-4 h-4 mr-1.5" /> Search
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-xs text-zinc-400">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={availableSlotsOnly}
                onChange={(e) => setAvailableSlotsOnly(e.target.checked)}
                className="w-4 h-4 rounded text-emerald-600 bg-zinc-900 border-zinc-700 focus:ring-emerald-500"
              />
              <span>Show only matches with open slots</span>
            </label>
            <span>{matches.length} matches found</span>
          </div>
        </form>
      </Card>

      {/* Matches Grid */}
      {loading ? (
        <LoadingSpinner message="Searching scheduled fixtures..." className="py-16" />
      ) : matches.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No upcoming matches found"
          description="Try clearing your filters or create a new community match for your squad."
          actionText="Create a Match"
          onAction={() => (window.location.href = "/matches/create")}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {matches.map((m) => {
            const isCricket = m.sport?.slug === "cricket";
            const filledSlots = m.total_slots - m.available_slots;
            const progressPercent = Math.min(100, Math.round((filledSlots / m.total_slots) * 100));

            return (
              <Card
                key={m.id}
                className="flex flex-col justify-between hover:border-zinc-700 transition-all group"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                        {isCricket ? (
                          <Target className="w-6 h-6 text-amber-400" />
                        ) : (
                          <Activity className="w-6 h-6 text-emerald-400" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-zinc-100 text-base leading-tight group-hover:text-emerald-400 transition-colors line-clamp-1">
                          {m.title}
                        </h3>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <Badge variant={isCricket ? "cricket" : "football"}>
                            {m.match_format}
                          </Badge>
                          <Badge variant={m.rule_mode === "CASUAL" ? "cricket" : "neutral"}>
                            {m.rule_mode === "CASUAL" ? (
                              <span className="inline-flex items-center gap-1">
                                <Flame className="w-3 h-3 text-amber-400" /> Casual
                              </span>
                            ) : (
                              "Standard"
                            )}
                          </Badge>
                          <Badge
                            variant={
                              m.status === "OPEN"
                                ? "football"
                                : m.status === "FULL"
                                ? "neutral"
                                : "captain"
                            }
                          >
                            {m.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Venue & Schedule */}
                  <div className="space-y-1.5 text-xs text-zinc-300">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      <span className="truncate">{m.venue_name}{m.city ? `, ${m.city}` : ""}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      <span>{new Date(m.scheduled_start_time).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</span>
                      <span className="text-zinc-600">•</span>
                      <Clock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      <span>{new Date(m.scheduled_start_time).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}</span>
                      {m.time_limit_minutes && (
                        <>
                          <span className="text-zinc-600">•</span>
                          <span className="text-emerald-400 font-semibold">{m.time_limit_minutes}m</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Capacity Bar */}
                  <div className="space-y-1 pt-1">
                    <div className="flex items-center justify-between text-[11px] text-zinc-400 font-medium">
                      <span>Roster Capacity</span>
                      <span className={m.available_slots > 0 ? "text-emerald-400 font-bold" : "text-zinc-500"}>
                        {m.available_slots > 0 ? `${m.available_slots} slots left` : "Roster Full"}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          m.available_slots === 0 ? "bg-zinc-600" : "bg-emerald-500"
                        }`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-zinc-800/80 flex items-center justify-between">
                  <div className="text-xs text-zinc-400">
                    Organized by <strong className="text-zinc-200">{m.creator?.full_name}</strong>
                  </div>

                  <Link href={`/matches/${m.id}`}>
                    <span className="inline-flex items-center text-xs font-semibold text-emerald-400 hover:text-emerald-300 gap-1">
                      View & Join <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
