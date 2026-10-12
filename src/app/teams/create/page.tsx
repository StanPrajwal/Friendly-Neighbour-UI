"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, AlertCircle, ArrowLeft, Plus, Target, Activity } from "lucide-react";
import { api } from "@/lib/api";
import { Sport } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export default function CreateTeamPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();

  const [sports, setSports] = useState<Sport[]>([]);
  const [loadingSports, setLoadingSports] = useState(true);

  // Form fields
  const [name, setName] = useState("");
  const [sportId, setSportId] = useState("");
  const [city, setCity] = useState("");
  const [description, setDescription] = useState("");
  const [isRecruiting, setIsRecruiting] = useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSports() {
      try {
        const fetched = await api.getSports();
        setSports(fetched);
        if (fetched.length > 0) {
          setSportId(fetched[0].id);
        }
      } catch (err) {
        console.error("Failed to load sports", err);
      } finally {
        setLoadingSports(false);
      }
    }
    loadSports();
  }, []);

  if (authLoading || loadingSports) {
    return <LoadingSpinner message="Preparing team creator..." className="py-20" />;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-12">
        <EmptyState
          icon={Shield}
          title="Sign In to Form a Team"
          description="You must be an authenticated member to create a sports squad and manage its roster as Captain."
          actionText="Sign In"
          onAction={() => (window.location.href = "/login")}
        />
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Please provide a team name.");
      return;
    }

    if (!sportId) {
      setError("Please select a sport.");
      return;
    }

    setSaving(true);
    try {
      const created = await api.createTeam({
        name: name.trim(),
        sport_id: sportId,
        city: city.trim() || undefined,
        description: description.trim() || undefined,
        is_recruiting: isRecruiting,
      });
      router.push(`/teams/${created.id}`);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || "Failed to create team. Name might already be taken.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <Link
        href="/teams"
        className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Teams
      </Link>

      <Card>
        <CardHeader
          title="Create a New Sports Team"
          description="Found a club, appoint yourself as Captain, and recruit local players."
        />

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Team Name"
            placeholder="e.g. Bangalore Strikers"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          {/* Sport Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Sport</label>
            <div className="grid grid-cols-2 gap-3">
              {sports.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSportId(s.id)}
                  className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all ${
                    sportId === s.id
                      ? s.slug === "cricket"
                        ? "bg-amber-950/40 border-amber-500 text-amber-200"
                        : "bg-emerald-950/40 border-emerald-500 text-emerald-200"
                      : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">
                    {s.slug === "cricket" ? (
                      <Target className="w-5 h-5 text-amber-400" />
                    ) : (
                      <Activity className="w-5 h-5 text-emerald-400" />
                    )}
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-bold">{s.name}</div>
                    <span className="text-[11px] text-zinc-400">Official Format</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Home City / Neighborhood (Optional)"
            placeholder="e.g. Koramangala, Bengaluru"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-zinc-300">Team Bio & Playstyle</label>
            <textarea
              rows={3}
              placeholder="Tell recruits about your skill expectations, game frequency, or ground location..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isRecruiting}
                onChange={(e) => setIsRecruiting(e.target.checked)}
                className="w-4 h-4 rounded text-emerald-600 bg-zinc-900 border-zinc-700 focus:ring-emerald-500"
              />
              <span className="text-xs text-zinc-300">
                Actively recruiting new players (allows community join requests)
              </span>
            </label>
          </div>

          <Button type="submit" size="lg" isLoading={saving} className="w-full mt-4">
            <Plus className="w-4 h-4 mr-2" /> Launch Team
          </Button>
        </form>
      </Card>
    </div>
  );
}
