"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClipboardList } from "lucide-react";
import { api } from "@/lib/api";
import { withNext } from "@/lib/redirect";
import { Tournament } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader } from "@/components/ui/Card";

/** Captain's registration form on the tournament page (the link the organizer shares). */
export const RegisterTeamCard: React.FC<{ tournament: Tournament }> = ({ tournament }) => {
  const router = useRouter();
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [players, setPlayers] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const here = `/tournaments/${tournament.id}`;

  if (!user) {
    return (
      <Card className="space-y-3">
        <h3 className="text-sm font-bold text-zinc-100">Register your team</h3>
        <p className="text-xs text-zinc-400">
          Captains sign in to register. Your players don&apos;t need accounts: you add them by name.
        </p>
        <div className="flex gap-2">
          <Link href={withNext("/register", here)}>
            <Button size="sm">Sign up as captain</Button>
          </Link>
          <Link href={withNext("/login", here)}>
            <Button size="sm" variant="outline">
              Log in
            </Button>
          </Link>
        </div>
      </Card>
    );
  }
  if (user.is_guest) {
    return (
      <Card className="text-xs text-amber-300">
        Captains need an account. Save yours with an email and password on your profile, then come back to register.
      </Card>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await api.registerTournamentTeam(tournament.id, { name, players: players.trim() || undefined });
      router.push(`${here}/teams/${res.team.id}`);
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Could not register the team.");
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Register your team"
        description={
          tournament.spots_left > 0
            ? `${tournament.spots_left} spots left. You'll be the captain.`
            : "Full: your team joins the waitlist and moves up if a team drops out."
        }
      />
      <form onSubmit={submit} className="space-y-3">
        <Input label="Team name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={64} />
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-zinc-300">
            Players <span className="font-normal text-zinc-500">(optional now; one per line, phone optional)</span>
          </label>
          <textarea
            value={players}
            onChange={(e) => setPlayers(e.target.value)}
            rows={5}
            maxLength={4000}
            placeholder={"Ravi Kumar, 98765 43210\nArjun Rao\nKiran"}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
          />
          <p className="text-[11px] text-zinc-500">
            Squad size {tournament.roster_min}–{tournament.roster_max}, including you. You can add players later too.
          </p>
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
        <Button type="submit" isLoading={saving}>
          <ClipboardList className="w-4 h-4 mr-1.5" /> Register team
        </Button>
      </form>
    </Card>
  );
};
