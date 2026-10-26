"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, CheckCircle, MapPin, Users } from "lucide-react";
import { api } from "@/lib/api";
import { DeclineReason, MatchRequest } from "@/types";
import { Button } from "@/components/ui/Button";

const REASONS: { value: DeclineReason; label: string }[] = [
  { value: "NOT_FREE", label: "Not free" },
  { value: "TOO_FAR", label: "Too far" },
  { value: "NOT_MY_LEVEL", label: "Not my level" },
];

/** A pending request: match summary plus Accept / Decline (with an optional private reason). */
export const MatchRequestCard: React.FC<{
  request: MatchRequest;
  onResponded: (updated: MatchRequest) => void;
  showMatchLink?: boolean;
}> = ({ request, onResponded, showMatchLink = true }) => {
  const [busy, setBusy] = useState<"accept" | "decline" | null>(null);
  const [declining, setDeclining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Requests are only ever loaded in the browser, so reading the clock here is safe
  const [now] = useState(() => Date.now());
  const hoursLeft = Math.max(0, Math.round((new Date(request.expires_at).getTime() - now) / 3600000));

  const respond = async (status: "ACCEPTED" | "DECLINED", reason?: DeclineReason) => {
    setBusy(status === "ACCEPTED" ? "accept" : "decline");
    setError(null);
    try {
      onResponded(await api.respondToMatchRequest(request.id, { status, decline_reason: reason }));
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Could not respond.");
    } finally {
      setBusy(null);
    }
  };

  const start = new Date(request.scheduled_start_time);
  return (
    <div className="p-4 rounded-xl bg-zinc-900 border border-emerald-800/50 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase font-semibold text-emerald-400">
            {request.organizer_name} wants you to play
          </p>
          <h4 className="text-sm font-bold text-zinc-100">
            {showMatchLink ? (
              <Link href={`/matches/${request.match_id}`} className="hover:underline">
                {request.match_title}
              </Link>
            ) : (
              request.match_title
            )}{" "}
            <span className="font-normal text-zinc-400">· {request.match_format}</span>
          </h4>
        </div>
        <span className="text-[11px] text-zinc-500 shrink-0">{hoursLeft}h left</span>
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-300">
        <span className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5 text-zinc-500" />
          {start.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })},{" "}
          {start.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
        </span>
        <span className="flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-zinc-500" />
          {request.venue_name}
          {request.city ? `, ${request.city}` : ""}
        </span>
        <span className="flex items-center gap-1">
          <Users className="w-3.5 h-3.5 text-zinc-500" />
          {request.available_slots > 0 ? `${request.available_slots} spots left` : "Full, you'd join the waitlist"}
        </span>
      </div>
      {request.message && <p className="text-xs italic text-zinc-400">&ldquo;{request.message}&rdquo;</p>}

      {declining ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-zinc-400 mr-1">Why? (only the organizer sees this)</span>
          {REASONS.map((r) => (
            <Button key={r.value} size="sm" variant="outline" onClick={() => respond("DECLINED", r.value)} disabled={!!busy}>
              {r.label}
            </Button>
          ))}
          <Button size="sm" variant="ghost" onClick={() => respond("DECLINED")} isLoading={busy === "decline"}>
            Skip
          </Button>
        </div>
      ) : (
        <div className="flex gap-2">
          <Button size="sm" onClick={() => respond("ACCEPTED")} isLoading={busy === "accept"}>
            <CheckCircle className="w-3.5 h-3.5 mr-1" /> Accept &amp; join
          </Button>
          <Button size="sm" variant="outline" onClick={() => setDeclining(true)} disabled={!!busy}>
            Decline
          </Button>
        </div>
      )}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
};
