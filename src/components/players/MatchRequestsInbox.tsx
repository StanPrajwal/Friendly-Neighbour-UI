"use client";

import React, { useEffect, useState } from "react";
import { Inbox } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { MatchRequest } from "@/types";
import { MatchRequestCard } from "@/components/players/MatchRequestCard";

/** "Requests for you": pending match requests for the signed-in player. Renders nothing when empty. */
export const MatchRequestsInbox: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<MatchRequest[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    api
      .getMyMatchRequests("PENDING")
      .then((r) => !cancelled && setRequests(r))
      .catch(() => !cancelled && setRequests([]));
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleResponded = (updated: MatchRequest) => {
    setRequests((prev) => prev.filter((r) => r.id !== updated.id));
    setNotice(
      updated.status === "DECLINED"
        ? `Declined ${updated.match_title}.`
        : updated.resulting_participant_status === "WAITLIST"
        ? `${updated.match_title} filled up, so you're on the waitlist.`
        : `You're in for ${updated.match_title}!`
    );
  };

  if (!user || (requests.length === 0 && !notice)) return null;

  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-100">
        <Inbox className="w-4 h-4 text-emerald-400" /> Requests for you
        {requests.length > 0 && (
          <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 text-[11px]">{requests.length}</span>
        )}
      </h2>
      {notice && <p className="text-xs text-emerald-400">{notice}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {requests.map((r) => (
          <MatchRequestCard key={r.id} request={r} onResponded={handleResponded} />
        ))}
      </div>
    </section>
  );
};
