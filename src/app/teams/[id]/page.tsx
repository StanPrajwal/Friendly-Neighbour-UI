"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  Shield,
  MapPin,
  UserPlus,
  LogOut,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowLeft,
  Crown,
  Settings,
  Mail,
  Send,
} from "lucide-react";
import { api } from "@/lib/api";
import { Team, TeamMember, TeamMembershipRequest, TeamInvitation } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";

export default function TeamDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: teamId } = use(params);
  const router = useRouter();
  const { user } = useAuth();

  const [team, setTeam] = useState<Team | null>(null);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [joinRequests, setJoinRequests] = useState<TeamMembershipRequest[]>([]);
  const [invitations, setInvitations] = useState<TeamInvitation[]>([]);
  const [loading, setLoading] = useState(true);

  // Active Tab: "roster" | "requests" | "invite" | "settings"
  const [activeTab, setActiveTab] = useState<"roster" | "requests" | "invite" | "settings">("roster");

  // Join Request state
  const [joinMessage, setJoinMessage] = useState("");
  const [requestSending, setRequestSending] = useState(false);
  const [hasRequested, setHasRequested] = useState(false);

  // Invite Player state
  const [inviteeId, setInviteeId] = useState("");
  const [inviteMessage, setInviteMessage] = useState("");
  const [inviteSending, setInviteSending] = useState(false);

  // Captaincy Transfer state
  const [selectedNewCaptainId, setSelectedNewCaptainId] = useState("");
  const [transferring, setTransferring] = useState(false);

  // Notifications
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadTeamData = async () => {
    try {
      const fetchedTeam = await api.getTeam(teamId);
      setTeam(fetchedTeam);
      const fetchedMembers = await api.getTeamMembers(teamId);
      setMembers(fetchedMembers);

      if (user && fetchedTeam.captain_id === user.id) {
        const [reqs, invites] = await Promise.all([
          api.getTeamJoinRequests(teamId),
          api.getTeamInvitations(teamId),
        ]);
        setJoinRequests(reqs);
        setInvitations(invites);
      }
    } catch (err: unknown) {
      console.error("Failed to load team data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeamData();
  }, [teamId, user?.id]);

  if (loading) {
    return <LoadingSpinner message="Loading squad roster and details..." className="py-20" />;
  }

  if (!team) {
    return (
      <div className="py-12 max-w-md mx-auto">
        <EmptyState
          icon={Users}
          title="Team Not Found"
          description="The requested team does not exist or may have been disbanded."
          actionText="Back to Teams"
          onAction={() => router.push("/teams")}
        />
      </div>
    );
  }

  const isCaptain = user?.id === team.captain_id;
  const isMember = user ? members.some((m) => m.user_id === user.id) : false;
  const isCricket = team.sport?.slug === "cricket";

  const handleSendJoinRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setRequestSending(true);
    setStatusMessage(null);
    try {
      await api.requestToJoinTeam(teamId, { message: joinMessage });
      setHasRequested(true);
      setStatusMessage({ type: "success", text: "Join request submitted to captain!" });
    } catch (err: unknown) {
      const e = err as { message?: string };
      setStatusMessage({ type: "error", text: e.message || "Failed to submit join request." });
    } finally {
      setRequestSending(false);
    }
  };

  const handleRespondToRequest = async (requestId: string, status: "ACCEPTED" | "REJECTED") => {
    try {
      await api.respondToJoinRequest(teamId, requestId, status);
      setStatusMessage({ type: "success", text: `Request ${status.toLowerCase()}!` });
      await loadTeamData();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setStatusMessage({ type: "error", text: e.message || "Failed to update request." });
    }
  };

  const handleSendInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteeId.trim()) return;
    setInviteSending(true);
    setStatusMessage(null);
    try {
      await api.invitePlayer(teamId, { invitee_id: inviteeId.trim(), message: inviteMessage });
      setStatusMessage({ type: "success", text: "Invitation sent to player!" });
      setInviteeId("");
      setInviteMessage("");
      const updatedInvites = await api.getTeamInvitations(teamId);
      setInvitations(updatedInvites);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setStatusMessage({ type: "error", text: e.message || "Failed to send invitation." });
    } finally {
      setInviteSending(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!confirm("Are you sure you want to remove this player from the team?")) return;
    try {
      await api.removeTeamMember(teamId, userId);
      setStatusMessage({ type: "success", text: "Member removed from roster." });
      await loadTeamData();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setStatusMessage({ type: "error", text: e.message || "Failed to remove member." });
    }
  };

  const handleLeaveTeam = async () => {
    if (!confirm("Are you sure you want to leave this team?")) return;
    try {
      await api.leaveTeam(teamId);
      setStatusMessage({ type: "success", text: "You have left the team." });
      await loadTeamData();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setStatusMessage({ type: "error", text: e.message || "Failed to leave team." });
    }
  };

  const handleTransferCaptaincy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNewCaptainId) return;
    if (!confirm("Are you sure? You will relinquish captain rights for this team.")) return;
    setTransferring(true);
    try {
      await api.transferCaptaincy(teamId, selectedNewCaptainId);
      setStatusMessage({ type: "success", text: "Captaincy transferred successfully!" });
      await loadTeamData();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setStatusMessage({ type: "error", text: e.message || "Failed to transfer captaincy." });
    } finally {
      setTransferring(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <Link
        href="/teams"
        className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Teams
      </Link>

      {/* Team Header Banner */}
      <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600/30 to-teal-500/20 border border-emerald-500/30 flex items-center justify-center text-3xl">
              {isCricket ? "🏏" : "⚽"}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-black text-zinc-100">{team.name}</h1>
                <Badge variant={isCricket ? "cricket" : "football"}>
                  {team.sport?.name}
                </Badge>
              </div>
              <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
                {team.city && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-zinc-500" /> {team.city}
                  </span>
                )}
                <span>•</span>
                <span>{members.length} Members</span>
                <span>•</span>
                <span className={team.is_recruiting ? "text-emerald-400 font-semibold" : "text-zinc-500"}>
                  {team.is_recruiting ? "Recruiting Open" : "Roster Full"}
                </span>
              </div>
            </div>
          </div>

          {/* Action button */}
          <div className="flex items-center gap-2">
            {!isMember && user && team.is_recruiting && !hasRequested && (
              <Button size="sm" onClick={() => setActiveTab("roster")}>
                <UserPlus className="w-4 h-4 mr-1.5" /> Request to Join
              </Button>
            )}

            {isMember && !isCaptain && (
              <Button variant="danger" size="sm" onClick={handleLeaveTeam}>
                <LogOut className="w-4 h-4 mr-1.5" /> Leave Team
              </Button>
            )}

            {isCaptain && (
              <Badge variant="captain" className="py-1 px-3">
                <Crown className="w-3.5 h-3.5 mr-1" /> Team Captain
              </Badge>
            )}
          </div>
        </div>

        {team.description && (
          <p className="text-sm text-zinc-300 leading-relaxed border-t border-zinc-800/80 pt-4">
            {team.description}
          </p>
        )}
      </div>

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

      {/* Tabs */}
      <div className="flex border-b border-zinc-800 space-x-2">
        <button
          onClick={() => setActiveTab("roster")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "roster"
              ? "border-emerald-500 text-emerald-400"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <Users className="w-4 h-4" /> Team Roster ({members.length})
        </button>

        {isCaptain && (
          <>
            <button
              onClick={() => setActiveTab("requests")}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
                activeTab === "requests"
                  ? "border-emerald-500 text-emerald-400"
                  : "border-transparent text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Mail className="w-4 h-4" /> Join Requests
              {joinRequests.filter((r) => r.status === "PENDING").length > 0 && (
                <span className="w-5 h-5 rounded-full bg-emerald-500 text-zinc-950 font-bold text-[10px] flex items-center justify-center">
                  {joinRequests.filter((r) => r.status === "PENDING").length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("invite")}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
                activeTab === "invite"
                  ? "border-emerald-500 text-emerald-400"
                  : "border-transparent text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <UserPlus className="w-4 h-4" /> Invite Players
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
                activeTab === "settings"
                  ? "border-emerald-500 text-emerald-400"
                  : "border-transparent text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Settings className="w-4 h-4" /> Captaincy & Settings
            </button>
          </>
        )}
      </div>

      {/* Tab 1: Roster */}
      {activeTab === "roster" && (
        <div className="space-y-4">
          {/* Join Request form for non-members */}
          {!isMember && user && team.is_recruiting && !hasRequested && (
            <Card className="p-4 border-emerald-900/60 bg-emerald-950/20">
              <h4 className="text-sm font-bold text-emerald-300">Request to Join {team.name}</h4>
              <p className="text-xs text-zinc-400 mt-0.5">
                Send a message to the captain with your position and skill details.
              </p>
              <form onSubmit={handleSendJoinRequest} className="mt-3 flex gap-2">
                <Input
                  placeholder="e.g. Opening batsman with tournament experience..."
                  value={joinMessage}
                  onChange={(e) => setJoinMessage(e.target.value)}
                  className="text-xs"
                />
                <Button type="submit" size="sm" isLoading={requestSending}>
                  Submit Request
                </Button>
              </form>
            </Card>
          )}

          <div className="space-y-2">
            {members.map((member) => {
              const isMemberCaptain = member.role === "CAPTAIN";
              const canRemove = isCaptain && !isMemberCaptain;

              return (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-sm text-zinc-200">
                      {member.user?.full_name?.charAt(0) || "P"}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-zinc-100">
                          {member.user?.full_name}
                        </span>
                        {isMemberCaptain && (
                          <Badge variant="captain">Captain</Badge>
                        )}
                      </div>
                      <span className="text-xs text-zinc-400">
                        Joined {new Date(member.joined_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {canRemove && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(member.user_id)}
                      title="Remove Member"
                      className="p-2 text-zinc-500 hover:text-red-400 hover:bg-zinc-800 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Join Requests (Captain Only) */}
      {activeTab === "requests" && isCaptain && (
        <div className="space-y-4">
          {joinRequests.length === 0 ? (
            <EmptyState
              icon={Mail}
              title="No Join Requests"
              description="No players have submitted requests to join this team yet."
            />
          ) : (
            <div className="space-y-2">
              {joinRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-start justify-between p-4 rounded-xl bg-zinc-900 border border-zinc-800"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-zinc-100">
                        {req.user?.full_name}
                      </span>
                      <span className="text-xs text-zinc-400">({req.user?.email})</span>
                      <Badge
                        variant={
                          req.status === "ACCEPTED"
                            ? "football"
                            : req.status === "REJECTED"
                            ? "neutral"
                            : "captain"
                        }
                      >
                        {req.status}
                      </Badge>
                    </div>
                    {req.message && (
                      <p className="text-xs text-zinc-300 italic">&ldquo;{req.message}&rdquo;</p>
                    )}
                    <span className="text-[11px] text-zinc-500">
                      Requested on {new Date(req.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {req.status === "PENDING" && (
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleRespondToRequest(req.id, "ACCEPTED")}
                      >
                        <CheckCircle className="w-3.5 h-3.5 mr-1" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleRespondToRequest(req.id, "REJECTED")}
                      >
                        <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Invite Players (Captain Only) */}
      {activeTab === "invite" && isCaptain && (
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Invite a Player"
              description="Send a team invitation directly using the player's User UUID."
            />
            <form onSubmit={handleSendInvitation} className="space-y-4">
              <Input
                label="Player User ID (UUID)"
                placeholder="e.g. 123e4567-e89b-12d3-a456-426614174000"
                value={inviteeId}
                onChange={(e) => setInviteeId(e.target.value)}
                required
              />
              <Input
                label="Invitation Message (Optional)"
                placeholder="e.g. We need an opening batsman for our Sunday fixtures!"
                value={inviteMessage}
                onChange={(e) => setInviteMessage(e.target.value)}
              />
              <Button type="submit" size="sm" isLoading={inviteSending}>
                <Send className="w-4 h-4 mr-1.5" /> Send Team Invitation
              </Button>
            </form>
          </Card>

          {/* Sent Invitations List */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              Sent Invitations ({invitations.length})
            </h4>
            {invitations.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs"
              >
                <div>
                  <span className="font-semibold text-zinc-200">
                    {inv.invitee?.full_name || inv.invitee_id}
                  </span>
                  {inv.message && <p className="text-zinc-400 italic mt-0.5">&ldquo;{inv.message}&rdquo;</p>}
                </div>
                <Badge
                  variant={
                    inv.status === "ACCEPTED"
                      ? "football"
                      : inv.status === "REJECTED"
                      ? "neutral"
                      : "captain"
                  }
                >
                  {inv.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Settings & Transfer Captaincy (Captain Only) */}
      {activeTab === "settings" && isCaptain && (
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Transfer Team Captaincy"
              description="Appoint another roster member as Team Captain. You will step down to regular player."
            />
            <form onSubmit={handleTransferCaptaincy} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-300">Select New Captain</label>
                <select
                  value={selectedNewCaptainId}
                  onChange={(e) => setSelectedNewCaptainId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  required
                >
                  <option value="">-- Choose Roster Member --</option>
                  {members
                    .filter((m) => m.user_id !== user?.id)
                    .map((m) => (
                      <option key={m.user_id} value={m.user_id}>
                        {m.user?.full_name} ({m.user?.email})
                      </option>
                    ))}
                </select>
              </div>

              <Button
                type="submit"
                variant="danger"
                size="md"
                disabled={!selectedNewCaptainId}
                isLoading={transferring}
              >
                <Crown className="w-4 h-4 mr-2" /> Transfer Official Captaincy
              </Button>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
