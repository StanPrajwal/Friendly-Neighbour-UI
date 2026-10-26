"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Zap } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface GuestJoinCardProps {
  matchId: string;
  teamSide: string;
  isFull: boolean;
  onJoined: (message: string) => void;
}

/** Lets someone who opened a shared link take a spot with just their name. */
export const GuestJoinCard: React.FC<GuestJoinCardProps> = ({ matchId, teamSide, isFull, onJoined }) => {
  const { refreshUser } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.guestJoinMatch(matchId, { full_name: name.trim(), phone: phone.trim() || undefined }, teamSide);
      await refreshUser();
      onJoined(res.join.message);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || "Could not join the match.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      id="guest-join"
      onSubmit={handleSubmit}
      className="p-4 rounded-xl bg-zinc-950/60 border border-emerald-800/50 space-y-3"
    >
      <div>
        <h3 className="text-sm font-bold text-zinc-100">
          {isFull ? "Join the waitlist" : "Grab a spot"} with just your name
        </h3>
        <p className="text-xs text-zinc-400">
          No sign-up needed. Already have an account?{" "}
          <Link href="/login" className="text-emerald-400 hover:underline font-semibold">
            Log in
          </Link>
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <Input
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={64}
          autoComplete="name"
          required
        />
        <Input
          placeholder="Phone (optional, for the organizer)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          maxLength={32}
          type="tel"
          autoComplete="tel"
        />
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
      <Button type="submit" size="md" isLoading={submitting} className="w-full sm:w-auto">
        <Zap className="w-4 h-4 mr-1.5" /> {isFull ? "Join Waitlist" : "Join Match"}
      </Button>
    </form>
  );
};
