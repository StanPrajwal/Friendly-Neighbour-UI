"use client";

import React, { useEffect, useState } from "react";
import { Clock, MapPin, Send, Users, X } from "lucide-react";
import { api } from "@/lib/api";
import { FindPlayersFilters, Match, MatchRequest, PlayerCard, SkillLevel } from "@/types";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { RatingBadge } from "@/components/stats/RatingBadge";
import { tagLabel, useStrengthTags } from "@/components/players/StrengthPicker";

const MAX_PER_SEND = 10;
const DISTANCES = [2, 5, 10];
const STATUS_STYLE: Record<string, string> = {
  PENDING: "text-amber-300",
  ACCEPTED: "text-emerald-400",
  DECLINED: "text-red-400",
  CANCELLED: "text-zinc-500",
  EXPIRED: "text-zinc-500",
};
const DECLINE_LABEL: Record<string, string> = { NOT_FREE: "not free", TOO_FAR: "too far", NOT_MY_LEVEL: "not their level" };

const FilterChip: React.FC<{ on: boolean; onClick: () => void; children: React.ReactNode }> = ({ on, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={on}
    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
      on ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300" : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
    }`}
  >
    {children}
  </button>
);

/** Organizer tool: find findable players who fit this match and ask them to join. */
export const FindPlayersPanel: React.FC<{ match: Match }> = ({ match }) => {
  const sportSlug = match.sport?.slug;
  const strengthTags = useStrengthTags(sportSlug);
  const [open, setOpen] = useState(false);
  const [filters, setFilters] = useState<FindPlayersFilters>({});
  const [players, setPlayers] = useState<PlayerCard[]>([]);
  const [requests, setRequests] = useState<MatchRequest[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  // Bumped after sending or withdrawing so the list and statuses refresh
  const [version, setVersion] = useState(0);
  const loadKey = `${JSON.stringify(filters)}|${version}`;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const loading = open && loadedKey !== loadKey;

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    Promise.all([api.findPlayers(match.id, filters), api.getMatchRequests(match.id)])
      .then(([found, sent]) => {
        if (cancelled) return;
        setPlayers(found);
        setRequests(sent);
      })
      .catch((err: unknown) => {
        if (!cancelled) setNotice({ ok: false, text: (err as { message?: string }).message || "Could not load players." });
      })
      .finally(() => !cancelled && setLoadedKey(loadKey));
    return () => {
      cancelled = true;
    };
  }, [open, match.id, filters, loadKey]);
  const reload = () => setVersion((v) => v + 1);

  const toggleTag = (key: string) =>
    setFilters((f) => {
      const tags = f.tags || [];
      return { ...f, tags: tags.includes(key) ? tags.filter((t) => t !== key) : [...tags, key] };
    });

  const toggleSelected = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : prev.length < MAX_PER_SEND ? [...prev, id] : prev
    );

  const send = async () => {
    setSending(true);
    setNotice(null);
    try {
      const res = await api.sendMatchRequests(match.id, { player_ids: selected, message: message.trim() || undefined });
      const skipped = res.skipped.length ? ` ${res.skipped.length} skipped: ${res.skipped.map((s) => s.reason).join(", ")}.` : "";
      setNotice({ ok: res.sent.length > 0, text: `Sent ${res.sent.length} request${res.sent.length === 1 ? "" : "s"}.${skipped}` });
      setSelected([]);
      setMessage("");
      reload();
    } catch (err: unknown) {
      setNotice({ ok: false, text: (err as { message?: string }).message || "Could not send requests." });
    } finally {
      setSending(false);
    }
  };

  const cancel = async (requestId: string) => {
    try {
      await api.cancelMatchRequest(match.id, requestId);
      reload();
    } catch (err: unknown) {
      setNotice({ ok: false, text: (err as { message?: string }).message || "Could not withdraw the request." });
    }
  };

  if (!open) {
    return (
      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-zinc-100">Still short of players?</h3>
          <p className="text-xs text-zinc-400">Find players nearby who suit this match and send them a request.</p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Users className="w-3.5 h-3.5 mr-1" /> Find players
        </Button>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader
        title="Find players"
        description="Players who opted in to being found, best fit first. Distances are approximate."
        action={
          <button type="button" onClick={() => setOpen(false)} className="p-1 text-zinc-400 hover:text-zinc-200" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        }
      />

      <div className="space-y-2 mb-4">
        <div className="flex flex-wrap gap-1.5">
          {strengthTags.map((t) => (
            <FilterChip key={t.key} on={!!filters.tags?.includes(t.key)} onClick={() => toggleTag(t.key)}>
              {t.label}
            </FilterChip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(["BEGINNER", "INTERMEDIATE", "ADVANCED"] as SkillLevel[]).map((level) => (
            <FilterChip
              key={level}
              on={filters.skill_level === level}
              onClick={() => setFilters((f) => ({ ...f, skill_level: f.skill_level === level ? undefined : level }))}
            >
              {level.charAt(0) + level.slice(1).toLowerCase()}
            </FilterChip>
          ))}
          <span className="w-px h-5 bg-zinc-800 mx-1" />
          {DISTANCES.map((km) => (
            <FilterChip
              key={km}
              on={filters.max_distance_km === km}
              onClick={() => setFilters((f) => ({ ...f, max_distance_km: f.max_distance_km === km ? undefined : km }))}
            >
              Within {km} km
            </FilterChip>
          ))}
          <FilterChip on={!!filters.available_only} onClick={() => setFilters((f) => ({ ...f, available_only: !f.available_only }))}>
            Free at this time
          </FilterChip>
          <FilterChip on={!!filters.played_with_me} onClick={() => setFilters((f) => ({ ...f, played_with_me: !f.played_with_me }))}>
            Played with me
          </FilterChip>
          <FilterChip
            on={filters.min_rating !== undefined}
            onClick={() => setFilters((f) => ({ ...f, min_rating: f.min_rating !== undefined ? undefined : 6 }))}
          >
            Rated 6+
          </FilterChip>
        </div>
      </div>

      {loading && players.length === 0 ? (
        <LoadingSpinner message="Finding players..." className="py-8" />
      ) : players.length === 0 ? (
        <p className="text-xs text-zinc-400 py-4">
          No findable players match these filters yet. Try fewer filters, or share the match on WhatsApp.
        </p>
      ) : (
        <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2 ${loading ? "opacity-60" : ""}`}>
          {players.map((p) => {
            const asked = p.request_status && p.request_status !== "CANCELLED" && p.request_status !== "EXPIRED";
            const isSelected = selected.includes(p.user_id);
            return (
              <label
                key={p.user_id}
                className={`p-3 rounded-xl border flex gap-3 ${
                  asked ? "opacity-70 cursor-default" : "cursor-pointer"
                } ${isSelected ? "border-emerald-500/60 bg-emerald-500/5" : "border-zinc-800 bg-zinc-900/80"}`}
              >
                <input
                  type="checkbox"
                  className="mt-1 accent-emerald-500"
                  checked={isSelected}
                  disabled={!!asked}
                  onChange={() => toggleSelected(p.user_id)}
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-zinc-100 truncate">{p.full_name}</span>
                    {p.rating != null ? <RatingBadge rating={p.rating} /> : <span className="text-[11px] text-zinc-500">Unrated</span>}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-zinc-400">
                    {(p.area_label || p.city) && (
                      <span className="flex items-center gap-0.5">
                        <MapPin className="w-3 h-3" /> {p.area_label || p.city}
                        {p.distance_band && ` · ${p.distance_band}`}
                      </span>
                    )}
                    {p.skill_level && <span>{p.skill_level.charAt(0) + p.skill_level.slice(1).toLowerCase()}</span>}
                    <span>{p.matches_played} matches</span>
                    {p.played_with_you > 0 && <span className="text-sky-300">Played with you {p.played_with_you}×</span>}
                    {p.available_at_match_time && (
                      <span className="flex items-center gap-0.5 text-emerald-400">
                        <Clock className="w-3 h-3" /> Usually free then
                      </span>
                    )}
                  </div>
                  {p.strength_tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {p.strength_tags.map((t) => (
                        <span key={t} className="px-1.5 py-0.5 rounded bg-zinc-800 text-[10px] text-zinc-300">
                          {tagLabel(strengthTags, t)}
                        </span>
                      ))}
                    </div>
                  )}
                  {asked && (
                    <p className={`text-[11px] font-semibold ${STATUS_STYLE[p.request_status!]}`}>
                      Request {p.request_status!.toLowerCase()}
                    </p>
                  )}
                </div>
              </label>
            );
          })}
        </div>
      )}

      {selected.length > 0 && (
        <div className="mt-4 flex flex-col sm:flex-row gap-2">
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={200}
            placeholder="Optional message, e.g. Need a fast bowler!"
            className="flex-1 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          <Button size="sm" onClick={send} isLoading={sending}>
            <Send className="w-3.5 h-3.5 mr-1" /> Send {selected.length} request{selected.length === 1 ? "" : "s"}
          </Button>
        </div>
      )}
      {notice && <p className={`mt-3 text-xs ${notice.ok ? "text-emerald-400" : "text-red-400"}`}>{notice.text}</p>}

      {requests.length > 0 && (
        <div className="mt-5 pt-4 border-t border-zinc-800">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-400 mb-2">Requests sent</h4>
          <div className="divide-y divide-zinc-800">
            {requests.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                <span className="text-zinc-200">{r.player_name}</span>
                <span className="flex items-center gap-2">
                  <span className={`font-semibold ${STATUS_STYLE[r.status]}`}>
                    {r.status === "ACCEPTED" && r.resulting_participant_status === "WAITLIST"
                      ? "Accepted (waitlist)"
                      : r.status.charAt(0) + r.status.slice(1).toLowerCase()}
                    {r.decline_reason && ` · ${DECLINE_LABEL[r.decline_reason]}`}
                  </span>
                  {r.status === "PENDING" && (
                    <button type="button" onClick={() => cancel(r.id)} className="text-zinc-500 hover:text-red-400">
                      Withdraw
                    </button>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};
