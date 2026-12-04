"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Trophy,
  MapPin,
  Calendar,
  Clock,
  Users,
  Shield,
  Zap,
  LogOut,
  Trash2,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  XCircle,
  Swords,
  Send,
  ExternalLink,
  Navigation,
  ShieldCheck,
  Play,
  Sliders,
  Target,
  Activity,
  Flame,
  Check,
} from "lucide-react";
import { api } from "@/lib/api";
import { Match, MatchParticipant, MatchRequest, Team, CricketLiveScore } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import InteractiveMap from "@/components/map/InteractiveMap";
import { MapMarker } from "@/components/map/types";
import { useCricketLiveScore } from "@/hooks/useCricketLiveScore";
import { LiveScoreHeader } from "@/components/cricket/LiveScoreHeader";
import { ActiveBatsmenCard } from "@/components/cricket/ActiveBatsmenCard";
import { ActiveBowlerCard } from "@/components/cricket/ActiveBowlerCard";
import { ScorekeeperConsole } from "@/components/cricket/ScorekeeperConsole";
import { DetailedScorecard } from "@/components/cricket/DetailedScorecard";
import { CricketMatchSetupModal } from "@/components/cricket/CricketMatchSetupModal";
import { useFootballLiveScore } from "@/hooks/useFootballLiveScore";
import { FootballLiveHeader } from "@/components/football/FootballLiveHeader";
import { FootballTimeline } from "@/components/football/FootballTimeline";
import { FootballScorekeeperConsole } from "@/components/football/FootballScorekeeperConsole";
import { FootballMatchSetupModal } from "@/components/football/FootballMatchSetupModal";
import { FootballLiveScore } from "@/types";
import { MatchRulesEditModal } from "@/components/matches/MatchRulesEditModal";
import { ShareMatchButtons } from "@/components/matches/ShareMatchButtons";
import { GuestJoinCard } from "@/components/matches/GuestJoinCard";
import { ClaimAccountCard } from "@/components/matches/ClaimAccountCard";
import { MatchPerformanceCard } from "@/components/stats/MatchPerformanceCard";
import { FindPlayersPanel } from "@/components/players/FindPlayersPanel";
import { MatchRequestCard } from "@/components/players/MatchRequestCard";



export default function MatchDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: matchId } = use(params);
  const router = useRouter();
  const { user } = useAuth();

  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [selectedSide, setSelectedSide] = useState("UNASSIGNED");

  // Opponent challenge state
  const [allTeams, setAllTeams] = useState<Team[]>([]);
  const [challengeTeamId, setChallengeTeamId] = useState("");
  const [challengeMessage, setChallengeMessage] = useState("");
  const [sendingChallenge, setSendingChallenge] = useState(false);

  // Status message
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Cricket scoring state
  const {
    liveScore,
    setLiveScore,
    isConnected: isWsConnected,
  } = useCricketLiveScore(matchId);
  const [isSetupModalOpen, setIsSetupModalOpen] = useState(false);
  const [isRulesEditModalOpen, setIsRulesEditModalOpen] = useState(false);
  const [showScorecardTab, setShowScorecardTab] = useState(false);

  // Football scoring state
  const {
    liveScore: footballLiveScore,
    setLiveScore: setFootballLiveScore,
    isConnected: isFootballWsConnected,
  } = useFootballLiveScore(matchId);
  const [isFootballSetupModalOpen, setIsFootballSetupModalOpen] = useState(false);


  const loadMatch = async () => {
    try {
      const fetched = await api.getMatch(matchId);
      setMatch(fetched);

      if (user && fetched.creator_id === user.id && fetched.match_type === "LOOKING_FOR_OPPONENT") {
        const teams = await api.getTeams({ sport_id: fetched.sport_id });
        setAllTeams(teams.filter((t) => t.id !== fetched.host_team_id));
      }
    } catch (err) {
      console.error("Failed to load match", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMatch();
  }, [matchId, user?.id]);

  // Someone opening the match from a request notification can answer it right here
  const [pendingRequest, setPendingRequest] = useState<MatchRequest | null>(null);
  useEffect(() => {
    if (!user) {
      setPendingRequest(null);
      return;
    }
    api
      .getMyMatchRequests("PENDING")
      .then((reqs) => setPendingRequest(reqs.find((r) => r.match_id === matchId) ?? null))
      .catch(() => setPendingRequest(null));
  }, [matchId, user]);

  if (loading) {
    return <LoadingSpinner message="Entering match lobby..." className="py-20" />;
  }

  if (!match) {
    return (
      <div className="py-12 max-w-md mx-auto">
        <EmptyState
          icon={Trophy}
          title="Match Not Found"
          description="This match fixture does not exist or has been removed."
          actionText="Back to Matches"
          onAction={() => router.push("/matches")}
        />
      </div>
    );
  }

  const isCreator = user?.id === match.creator_id;
  const isCricket = match.sport?.slug === "cricket";
  const isFootball = match.sport?.slug === "football";
  const myParticipant = user ? match.participants.find((p) => p.user_id === user.id) : null;
  const isConfirmed = myParticipant?.status === "CONFIRMED";
  const isWaitlisted = myParticipant?.status === "WAITLIST";

  const filledSlots = match.total_slots - match.available_slots;
  const progressPercent = Math.min(100, Math.round((filledSlots / match.total_slots) * 100));

  // Tournament games: rosters come from the teams, so nobody joins, withdraws or invites here
  const tournament = match.tournament ?? null;
  const isJoinable = !tournament && (match.status === "OPEN" || match.status === "FULL");
  const isShareable = !tournament && !["CANCELLED", "COMPLETED"].includes(match.status);

  const handleJoin = async () => {
    if (!user) {
      // People arriving from a shared link join with just their name
      document.getElementById("guest-join")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setJoining(true);
    setStatusMessage(null);
    try {
      const res = await api.joinMatch(matchId, selectedSide);
      setStatusMessage({ type: "success", text: res.message });
      await loadMatch();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setStatusMessage({ type: "error", text: e.message || "Failed to join match." });
    } finally {
      setJoining(false);
    }
  };

  const handleWithdraw = async () => {
    if (!confirm("Are you sure you want to withdraw from this match?")) return;
    setWithdrawing(true);
    setStatusMessage(null);
    try {
      await api.withdrawFromMatch(matchId);
      setStatusMessage({ type: "success", text: "You have withdrawn from the match." });
      await loadMatch();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setStatusMessage({ type: "error", text: e.message || "Failed to withdraw." });
    } finally {
      setWithdrawing(false);
    }
  };

  const handleRemoveParticipant = async (targetUserId: string) => {
    if (!confirm("Remove this player from the roster?")) return;
    try {
      await api.removeMatchParticipant(matchId, targetUserId);
      setStatusMessage({ type: "success", text: "Player removed from roster." });
      await loadMatch();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setStatusMessage({ type: "error", text: e.message || "Failed to remove player." });
    }
  };

  const handleCancelMatch = async () => {
    if (!confirm("Cancel this match? This cannot be undone.")) return;
    try {
      await api.cancelMatch(matchId);
      setStatusMessage({ type: "success", text: "Match has been cancelled." });
      await loadMatch();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setStatusMessage({ type: "error", text: e.message || "Failed to cancel match." });
    }
  };

  const handleSendChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeTeamId) return;
    setSendingChallenge(true);
    setStatusMessage(null);
    try {
      await api.sendMatchChallenge(matchId, {
        challenged_team_id: challengeTeamId,
        message: challengeMessage || undefined,
      });
      setStatusMessage({ type: "success", text: "Opponent challenge sent!" });
      setChallengeTeamId("");
      setChallengeMessage("");
      await loadMatch();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setStatusMessage({ type: "error", text: e.message || "Failed to send challenge." });
    } finally {
      setSendingChallenge(false);
    }
  };

  const handleRespondChallenge = async (challengeId: string, status: "ACCEPTED" | "REJECTED") => {
    try {
      await api.respondToMatchChallenge(challengeId, status);
      setStatusMessage({ type: "success", text: `Challenge ${status.toLowerCase()}!` });
      await loadMatch();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setStatusMessage({ type: "error", text: e.message || "Failed to update challenge." });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <Link
        href={tournament ? `/tournaments/${tournament.id}` : "/matches"}
        className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> {tournament ? `Back to ${tournament.name}` : "Back to Matches"}
      </Link>
      {tournament && (
        <p className="text-xs font-semibold text-emerald-400">
          {tournament.name} · {tournament.stage === "POOL" && tournament.pool ? `Pool ${tournament.pool} · ` : ""}Match{" "}
          {tournament.fixture_number}
        </p>
      )}

      {/* Main Banner */}
      <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0">
              {isCricket ? (
                <Target className="w-8 h-8 text-amber-400" />
              ) : (
                <Activity className="w-8 h-8 text-emerald-400" />
              )}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-zinc-100">{match.title}</h1>
                <Badge variant={isCricket ? "cricket" : "football"}>
                  {match.match_format}
                </Badge>
                <Badge variant={match.rule_mode === "CASUAL" ? "cricket" : "neutral"} className="inline-flex items-center gap-1">
                  {match.rule_mode === "CASUAL" ? (
                    <>
                      <Flame className="w-3 h-3 text-amber-400" /> Casual Rules
                    </>
                  ) : (
                    <>
                      <Trophy className="w-3 h-3 text-amber-400" /> Standard
                    </>
                  )}
                </Badge>
                <Badge
                  variant={
                    match.status === "OPEN"
                      ? "football"
                      : match.status === "FULL"
                      ? "neutral"
                      : "captain"
                  }
                >
                  {match.status}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-300 pt-1">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                  {match.venue_name}{match.city ? `, ${match.city}` : ""}
                </span>
                <span className="text-zinc-600">•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                  {new Date(match.scheduled_start_time).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
                </span>
                <span className="text-zinc-600">•</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-zinc-500" />
                  {new Date(match.scheduled_start_time).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                </span>
                {match.time_limit_minutes && (
                  <>
                    <span className="text-zinc-600">•</span>
                    <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-emerald-500" />
                      {match.time_limit_minutes}m Time Limit
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Join / Status Action Controls */}
          <div className="flex items-center gap-2">
            {isCreator && ["OPEN", "FULL", "DRAFT"].includes(match.status) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsRulesEditModalOpen(true)}
              >
                <Sliders className="w-3.5 h-3.5 mr-1 text-emerald-400" /> Edit Rules
              </Button>
            )}

            {!user ? null : !myParticipant ? (
              tournament ? null : match.status === "OPEN" ? (
                <Button size="md" onClick={handleJoin} isLoading={joining} className="shadow-lg shadow-emerald-950/60">
                  <Zap className="w-4 h-4 mr-1.5" /> Join Match
                </Button>
              ) : match.status === "FULL" ? (
                <Button variant="secondary" size="md" onClick={handleJoin} isLoading={joining}>
                  Join Waitlist
                </Button>
              ) : null
            ) : isConfirmed ? (
              <div className="flex items-center gap-2">
                <Badge variant="football" className="py-1.5 px-3 font-bold">
                  <CheckCircle className="w-3.5 h-3.5 mr-1" /> Confirmed Player
                </Badge>
                {!isCreator && !tournament && (
                  <Button variant="danger" size="sm" onClick={handleWithdraw} isLoading={withdrawing}>
                    <LogOut className="w-3.5 h-3.5 mr-1" /> Withdraw
                  </Button>
                )}
              </div>
            ) : isWaitlisted ? (
              <div className="flex items-center gap-2">
                <Badge variant="captain" className="py-1.5 px-3">
                  On Waitlist
                </Badge>
                <Button variant="outline" size="sm" onClick={handleWithdraw} isLoading={withdrawing}>
                  Withdraw
                </Button>
              </div>
            ) : null}

            {isCreator && match.status !== "CANCELLED" && (
              <Button variant="outline" size="sm" onClick={handleCancelMatch}>
                <XCircle className="w-3.5 h-3.5 mr-1 text-red-400" /> Cancel Match
              </Button>
            )}
          </div>
        </div>

        {/* Capacity Bar */}
        <div className="pt-2 border-t border-zinc-800/80 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Roster Slots</span>
            <span className={match.available_slots > 0 ? "text-emerald-400 font-bold" : "text-zinc-500"}>
              {match.available_slots > 0
                ? `${match.available_slots} of ${match.total_slots} open slots remaining`
                : `Full (${match.total_slots} players confirmed)`}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                match.available_slots === 0 ? "bg-zinc-600" : "bg-emerald-500"
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          {isShareable && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <span className="text-xs text-zinc-400">Need more players? Send the link to your group.</span>
              <ShareMatchButtons match={match} />
            </div>
          )}
        </div>

        {!user && isJoinable && (
          <GuestJoinCard
            matchId={matchId}
            teamSide={selectedSide}
            isFull={match.status === "FULL"}
            onJoined={(message) => {
              setStatusMessage({ type: "success", text: message });
              loadMatch();
            }}
          />
        )}

        {/* Custom House Rules Badges */}
        {match.rule_mode === "CASUAL" && match.custom_rules && Object.keys(match.custom_rules).length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-zinc-800/40">
            <span className="text-[11px] font-semibold text-zinc-400">Casual House Rules:</span>
            {match.custom_rules.overs && (
              <span className="px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-[11px] text-zinc-300">
                {match.custom_rules.overs} Overs
              </span>
            )}
            {match.custom_rules.wickets && (
              <span className="px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-[11px] text-zinc-300">
                {match.custom_rules.wickets} Wickets
              </span>
            )}
            {match.custom_rules.last_man_standing && (
              <span className="px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-[11px] text-zinc-300">
                Last Man Stands
              </span>
            )}
            {match.custom_rules.rolling_subs && (
              <span className="px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-[11px] text-zinc-300">
                Rolling Substitutions
              </span>
            )}
            {match.custom_rules.no_offside && (
              <span className="px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-[11px] text-zinc-300">
                No Offside Rule
              </span>
            )}
            {match.custom_rules.wide_penalty_runs === 2 && (
              <span className="px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-[11px] text-zinc-300">
                Wide = 2 Runs (Fast Turf)
              </span>
            )}
          </div>
        )}

        {match.rules_or_notes && (
          <p className="text-xs text-zinc-400 italic pt-1">
            Rules & Equipment: &ldquo;{match.rules_or_notes}&rdquo;
          </p>
        )}
      </div>

      {user?.is_guest && <ClaimAccountCard />}

      {pendingRequest && (
        <MatchRequestCard
          request={pendingRequest}
          showMatchLink={false}
          onResponded={(updated) => {
            setPendingRequest(null);
            setStatusMessage({
              type: "success",
              text:
                updated.status === "DECLINED"
                  ? "Request declined."
                  : updated.resulting_participant_status === "WAITLIST"
                  ? "The match filled up, so you're on the waitlist."
                  : "You're in! See you at the ground.",
            });
            loadMatch();
          }}
        />
      )}

      {isCreator && !tournament && match.status === "OPEN" && <FindPlayersPanel match={match} />}

      {/* Cricket Live Scoring Section */}
      {isCricket && (
        <div className="space-y-4">
          {liveScore?.is_configured ? (
            <>
              <LiveScoreHeader
                score={liveScore}
                isConnected={isWsConnected}
              />

              {/* View Toggle Tabs */}
              <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
                <button
                  type="button"
                  onClick={() => setShowScorecardTab(false)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    !showScorecardTab
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  Live Action
                </button>
                <button
                  type="button"
                  onClick={() => setShowScorecardTab(true)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    showScorecardTab
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  Full Scorecard
                </button>
              </div>

              {!showScorecardTab ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ActiveBatsmenCard
                      striker={liveScore.striker ?? null}
                      nonStriker={liveScore.non_striker ?? null}
                    />
                    <ActiveBowlerCard bowler={liveScore.current_bowler ?? null} />
                  </div>

                  {(isCreator || isConfirmed) &&
                    !liveScore.is_match_completed &&
                    (!liveScore.is_innings_completed || liveScore.awaiting_next_innings) && (
                      <ScorekeeperConsole
                        matchId={matchId}
                        liveScore={liveScore}
                        participants={match.participants}
                        onScoreUpdated={(updated: CricketLiveScore) => setLiveScore(updated)}
                      />
                    )}
                </div>
              ) : (
                <DetailedScorecard matchId={matchId} />
              )}
            </>
          ) : (
            <Card className="p-6 text-center space-y-3 bg-zinc-900/60 border border-zinc-800">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto">
                <Target className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-base font-bold text-zinc-100">Live Cricket Scoring</h3>
              <p className="text-xs text-zinc-400 max-w-md mx-auto">
                {isCreator
                  ? "Initialize the match configuration (overs, wickets, toss, opening players) to start ball-by-ball scoring."
                  : "Match scoring has not started yet. Waiting for the match organizer to configure the toss and start innings."}
              </p>
              {isCreator && (
                <div className="pt-2">
                  <Button
                    size="sm"
                    onClick={() => setIsSetupModalOpen(true)}
                    className="shadow-lg shadow-emerald-950/60"
                  >
                    <Play className="w-3.5 h-3.5 mr-1.5" /> Start Match / Toss
                  </Button>
                </div>
              )}
            </Card>
          )}
        </div>
      )}

      {/* Football Live Scoring Section */}
      {isFootball && (
        <div className="space-y-4">
          {footballLiveScore?.is_configured ? (
            <>
              <FootballLiveHeader
                score={footballLiveScore}
                isConnected={isFootballWsConnected}
              />

              <div className="space-y-4">
                {(isCreator || isConfirmed) && (
                  <FootballScorekeeperConsole
                    matchId={matchId}
                    liveScore={footballLiveScore}
                    participants={match.participants}
                    onScoreUpdated={(updated: FootballLiveScore) =>
                      setFootballLiveScore(updated)
                    }
                  />
                )}

                <FootballTimeline score={footballLiveScore} />
              </div>
            </>
          ) : (
            <Card className="p-6 text-center space-y-3 bg-zinc-900/60 border border-zinc-800">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-xl">
                <Activity className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-base font-bold text-zinc-100">Live Football Scoring</h3>
              <p className="text-xs text-zinc-400 max-w-md mx-auto">
                {isCreator
                  ? "Configure match timing (halves, duration, extra time, substitution limits) to kick off the authoritative match clock and scoreboard."
                  : "Match scoring has not started yet. Waiting for the match organizer to initialize the match clock."}
              </p>
              {isCreator && (
                <div className="pt-2">
                  <Button
                    size="sm"
                    onClick={() => setIsFootballSetupModalOpen(true)}
                    className="shadow-lg shadow-emerald-950/60"
                  >
                    <Play className="w-3.5 h-3.5 mr-1.5" /> Initialize Football Match
                  </Button>
                </div>
              )}
            </Card>
          )}
        </div>
      )}

      {match.status === "COMPLETED" && <MatchPerformanceCard matchId={matchId} />}

      {/* Ground Venue & Map Navigation */}
      <Card>
        <CardHeader
          title="Match Venue & Navigation"
          description="Ground coordinates, directions, and locality information."
        />

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-zinc-950/60 border border-zinc-800">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-bold text-sm text-zinc-100 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  {match.venue_name}
                </h4>
                {match.venue?.is_verified && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-800">
                    <ShieldCheck className="w-3 h-3" /> Verified Pitch
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                {match.venue_address || "Ground address not specified"}
                {match.city ? ` • ${match.city}` : ""}
              </p>
              {match.venue?.amenities && match.venue.amenities.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {match.venue.amenities.map((a) => (
                    <span
                      key={a}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300"
                    >
                      <Check className="w-2.5 h-2.5 text-emerald-400" /> {a}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {match.latitude !== null && match.latitude !== undefined && match.longitude !== null && match.longitude !== undefined && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${match.latitude},${match.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs shrink-0 transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" />
                Directions in Maps
                <ExternalLink className="w-3 h-3 ml-0.5" />
              </a>
            )}
          </div>

          {/* Interactive Map preview */}
          {match.latitude !== null && match.latitude !== undefined && match.longitude !== null && match.longitude !== undefined && (
            <InteractiveMap
              center={{ latitude: match.latitude, longitude: match.longitude }}
              zoom={14}
              markers={[
                {
                  id: "match-venue-pin",
                  latitude: match.latitude,
                  longitude: match.longitude,
                  title: match.venue_name,
                  subtitle: match.venue_address || match.city || undefined,
                  category: isCricket ? "cricket" : "football",
                },
              ]}
              className="h-[240px] w-full rounded-2xl"
              interactive={false}
            />
          )}
        </div>
      </Card>


      {/* Status Notifications */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
            statusMessage.type === "success"
              ? "bg-emerald-950/60 border-emerald-800 text-emerald-300"
              : "bg-red-950/60 border-red-800 text-red-300"
          }`}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Opponent Challenge Section (if applicable) */}
      {match.match_type === "LOOKING_FOR_OPPONENT" && (
        <Card>
          <CardHeader
            title="Team Challenge Lobby"
            description="Organized between two rival squads. Challenges must be accepted by the opposing captain."
          />

          {match.opposing_team ? (
            <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-950/60 border border-emerald-800/40">
              <div className="flex items-center gap-3">
                <Swords className="w-6 h-6 text-emerald-400" />
                <div>
                  <h4 className="font-bold text-sm text-zinc-100">
                    {match.host_team?.name || "Host Team"} vs {match.opposing_team.name}
                  </h4>
                  <p className="text-xs text-emerald-400 font-semibold">Opponent Confirmed!</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-zinc-400">
                This match is waiting for an opposing team to accept the challenge.
              </p>

              {/* Challenge sender for host captain */}
              {isCreator && (
                <form onSubmit={handleSendChallenge} className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={challengeTeamId}
                    onChange={(e) => setChallengeTeamId(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    required
                  >
                    <option value="">-- Choose Team to Challenge --</option>
                    {allTeams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.city || "Area"})
                      </option>
                    ))}
                  </select>

                  <Input
                    placeholder="Challenge message..."
                    value={challengeMessage}
                    onChange={(e) => setChallengeMessage(e.target.value)}
                    className="text-xs"
                  />

                  <Button type="submit" size="sm" isLoading={sendingChallenge}>
                    <Send className="w-3.5 h-3.5 mr-1" /> Send Challenge
                  </Button>
                </form>
              )}
            </div>
          )}
        </Card>
      )}

      {/* Roster & Participant Slots */}
      <Card>
        <CardHeader
          title={`Match Roster (${match.participants.filter((p) => p.status === "CONFIRMED").length}/${match.total_slots})`}
          description="Confirmed players and open slots."
        />

        <div className="space-y-4">
          {(tournament
            ? [
                { key: "TEAM_A", title: match.host_team?.name ?? "Home side" },
                { key: "TEAM_B", title: match.opposing_team?.name ?? "Away side" },
              ]
            : [{ key: "ALL", title: null }]
          ).map((group) => (
            <div key={group.key} className="space-y-2">
              {group.title && <h4 className="text-xs font-bold uppercase tracking-wide text-zinc-400">{group.title}</h4>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {match.participants
            .filter((p) => p.status === "CONFIRMED" && (group.key === "ALL" || p.team_side === group.key))
            .map((p, idx) => {
              const isPlayerCaptain = p.user_id === match.creator_id;
              const canRemove = isCreator && !isPlayerCaptain;

              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/80 border border-zinc-800"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-xs text-zinc-200">
                      {idx + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-xs text-zinc-100">
                          {p.user?.full_name}
                        </span>
                        {isPlayerCaptain && (
                          <Badge variant="captain">Captain</Badge>
                        )}
                      </div>
                      <span className="text-[11px] text-zinc-500">
                        Joined {new Date(p.joined_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>

                  {canRemove && (
                    <button
                      type="button"
                      onClick={() => handleRemoveParticipant(p.user_id)}
                      title="Remove Player"
                      className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-zinc-800 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* Render remaining open slots */}
          {Array.from({ length: match.available_slots }).map((_, i) => (
            <div
              key={`open-slot-${i}`}
              className="flex items-center justify-between p-3 rounded-xl border border-dashed border-zinc-800/80 bg-zinc-950/30 text-xs text-zinc-500"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full border border-dashed border-zinc-800 flex items-center justify-center text-xs">
                  {match.total_slots - match.available_slots + i + 1}
                </div>
                <span>Available Open Slot</span>
              </div>
              {!myParticipant && isJoinable && (
                <button
                  type="button"
                  onClick={handleJoin}
                  className="text-xs text-emerald-400 hover:underline font-semibold"
                >
                  Claim Slot
                </button>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Cricket Match Setup Modal */}
      {isCricket && isSetupModalOpen && (
        <CricketMatchSetupModal
          matchId={matchId}
          participants={match.participants}
          teams={
            match.host_team && match.opposing_team
              ? [
                  { id: match.host_team.id, name: match.host_team.name },
                  { id: match.opposing_team.id, name: match.opposing_team.name },
                ]
              : []
          }
          defaultOvers={match.custom_rules?.overs || 20}
          defaultWickets={match.custom_rules?.wickets || 10}
          defaultWidePenalty={match.custom_rules?.wide_penalty_runs || 1}
          defaultReballOnWide={match.custom_rules?.reball_on_wide ?? true}
          onClose={() => setIsSetupModalOpen(false)}
          onConfigured={(sc: CricketLiveScore) => {
            setLiveScore(sc);
            setIsSetupModalOpen(false);
          }}
        />
      )}

      {/* Football Match Setup Modal */}
      {isFootball && isFootballSetupModalOpen && (
        <FootballMatchSetupModal
          matchId={matchId}
          isOpen={isFootballSetupModalOpen}
          initialTeamAName={match.host_team?.name || "Home Team"}
          initialTeamBName="Away Team"
          onClose={() => setIsFootballSetupModalOpen(false)}
          onConfigSaved={(sc: FootballLiveScore) => {
            setFootballLiveScore(sc);
            setIsFootballSetupModalOpen(false);
          }}
        />
      )}

      {/* Match Rules Edit Modal */}
      {isRulesEditModalOpen && (
        <MatchRulesEditModal
          match={match}
          isOpen={isRulesEditModalOpen}
          onClose={() => setIsRulesEditModalOpen(false)}
          onUpdated={(updated) => setMatch(updated)}
        />
      )}
    </div>
  );
}
