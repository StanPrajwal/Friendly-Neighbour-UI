"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Users, Plus, Search, MapPin, Filter, Shield, ArrowRight, Target, Activity } from "lucide-react";
import { api } from "@/lib/api";
import { Team, Sport } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";

export default function TeamsPage() {
  const { user } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedSportId, setSelectedSportId] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [recruitingOnly, setRecruitingOnly] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [fetchedSports, fetchedTeams] = await Promise.all([
          api.getSports(),
          api.getTeams(),
        ]);
        setSports(fetchedSports);
        setTeams(fetchedTeams);
      } catch (err) {
        console.error("Failed to load teams or sports", err);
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
      const filtered = await api.getTeams({
        sport_id: selectedSportId || undefined,
        city: cityFilter || undefined,
        search: searchTerm || undefined,
        recruiting_only: recruitingOnly || undefined,
      });
      setTeams(filtered);
    } catch (err) {
      console.error("Failed to filter teams", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch();
  }, [selectedSportId, recruitingOnly]);

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-100 tracking-tight">
            Discover Sports Teams
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Join a local Cricket squad, Football club, or build your own roster as Captain.
          </p>
        </div>

        <Link href="/teams/create">
          <Button size="md" className="shadow-lg shadow-emerald-950/40">
            <Plus className="w-4 h-4 mr-1.5" /> Create Team
          </Button>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4 sm:p-5">
        <form onSubmit={handleSearch} className="space-y-4">
          {/* Sport Selector Pills */}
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
            <div className="sm:col-span-5">
              <Input
                placeholder="Search teams by name or description..."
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
                checked={recruitingOnly}
                onChange={(e) => setRecruitingOnly(e.target.checked)}
                className="w-4 h-4 rounded text-emerald-600 bg-zinc-900 border-zinc-700 focus:ring-emerald-500"
              />
              <span>Show only teams currently recruiting players</span>
            </label>
            <span>{teams.length} teams found</span>
          </div>
        </form>
      </Card>

      {/* Teams Grid */}
      {loading ? (
        <LoadingSpinner message="Searching local teams..." className="py-16" />
      ) : teams.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No teams found"
          description="Try broadening your search query or be the first captain to create a team in your neighborhood."
          actionText="Create a New Team"
          onAction={() => (window.location.href = "/teams/create")}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {teams.map((t) => {
            const isCricket = t.sport?.slug === "cricket";
            return (
              <Card
                key={t.id}
                className="flex flex-col justify-between hover:border-zinc-700 transition-all group"
              >
                <div>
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
                        <h3 className="font-bold text-zinc-100 text-base leading-tight group-hover:text-emerald-400 transition-colors">
                          {t.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant={isCricket ? "cricket" : "football"}>
                            {t.sport?.name || "Sport"}
                          </Badge>
                          {t.city && (
                            <span className="text-xs text-zinc-400 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-zinc-500" /> {t.city}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-400 mt-4 line-clamp-2 leading-relaxed">
                    {t.description || "Active community sports club open to friendly matches."}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-zinc-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-800 flex items-center justify-center text-[10px] text-emerald-400 font-bold">
                      {t.captain?.full_name?.charAt(0) || "C"}
                    </div>
                    <span className="text-xs text-zinc-400">
                      Captained by <strong className="text-zinc-200">{t.captain?.full_name || "Captain"}</strong>
                    </span>
                  </div>

                  <Link href={`/teams/${t.id}`}>
                    <span className="inline-flex items-center text-xs font-semibold text-emerald-400 hover:text-emerald-300 gap-1">
                      View <ArrowRight className="w-3.5 h-3.5" />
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
