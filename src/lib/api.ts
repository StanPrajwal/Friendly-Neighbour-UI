import { TokenResponse, User, PlayerProfile, Sport, PlayerSportPreference } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

class ApiClient {
  private getAccessToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("fn_access_token");
  }

  private getRefreshToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("fn_refresh_token");
  }

  public setTokens(tokens: TokenResponse) {
    if (typeof window === "undefined") return;
    localStorage.setItem("fn_access_token", tokens.access_token);
    localStorage.setItem("fn_refresh_token", tokens.refresh_token);
  }

  public clearTokens() {
    if (typeof window === "undefined") return;
    localStorage.removeItem("fn_access_token");
    localStorage.removeItem("fn_refresh_token");
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = this.getAccessToken();

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    let response = await fetch(url, { ...options, headers });

    // Handle token expiration & automatic refresh
    if (response.status === 401 && this.getRefreshToken()) {
      const refreshed = await this.tryRefreshToken();
      if (refreshed) {
        headers["Authorization"] = `Bearer ${this.getAccessToken()}`;
        response = await fetch(url, { ...options, headers });
      } else {
        this.clearTokens();
      }
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const message = errorData.error?.message || errorData.detail || `Request failed with status ${response.status}`;
      const code = errorData.error?.code || "REQUEST_FAILED";
      const error = new Error(message) as Error & { code?: string; details?: unknown };
      error.code = code;
      error.details = errorData.error?.details;
      throw error;
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  private async tryRefreshToken(): Promise<boolean> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return false;

    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!response.ok) return false;
      const data: TokenResponse = await response.json();
      this.setTokens(data);
      return true;
    } catch {
      return false;
    }
  }

  // --- Auth Endpoints ---
  async register(data: { email: string; password: string; full_name: string; phone?: string }): Promise<TokenResponse> {
    const res = await this.request<TokenResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
    this.setTokens(res);
    return res;
  }

  async login(data: { email: string; password: string }): Promise<TokenResponse> {
    const res = await this.request<TokenResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
    this.setTokens(res);
    return res;
  }

  async claimGuestAccount(data: { email: string; password: string }): Promise<TokenResponse> {
    const res = await this.request<TokenResponse>("/auth/claim-guest", {
      method: "POST",
      body: JSON.stringify(data),
    });
    this.setTokens(res);
    return res;
  }

  logout() {
    this.clearTokens();
  }

  // --- User & Profile Endpoints ---
  async getMe(): Promise<User> {
    return this.request<User>("/users/me");
  }

  async updateMe(data: { full_name?: string; phone?: string }): Promise<User> {
    return this.request<User>("/users/me", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async getProfile(): Promise<PlayerProfile> {
    return this.request<PlayerProfile>("/users/me/profile");
  }

  async updateProfile(data: {
    bio?: string;
    city?: string;
    avatar_url?: string;
    preferred_side?: string;
    sport_preferences?: {
      sport_id: string;
      skill_level: string;
      primary_position?: string | null;
      secondary_position?: string | null;
      strength_tags?: string[];
    }[];
    is_discoverable?: boolean;
    accepts_match_requests?: boolean;
    area_label?: string;
    home_lat?: number;
    home_lng?: number;
    clear_home_location?: boolean;
    availability?: import("@/types").AvailabilitySlot[];
  }): Promise<PlayerProfile> {
    return this.request<PlayerProfile>("/users/me/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  // --- Sports Endpoints ---
  async getSports(): Promise<Sport[]> {
    return this.request<Sport[]>("/sports");
  }

  // --- Team Endpoints ---
  async getTeams(params: {
    sport_id?: string;
    city?: string;
    search?: string;
    recruiting_only?: boolean;
    skip?: number;
    limit?: number;
  } = {}): Promise<import("@/types").Team[]> {
    const query = new URLSearchParams();
    if (params.sport_id) query.append("sport_id", params.sport_id);
    if (params.city) query.append("city", params.city);
    if (params.search) query.append("search", params.search);
    if (params.recruiting_only) query.append("recruiting_only", "true");
    if (params.skip) query.append("skip", String(params.skip));
    if (params.limit) query.append("limit", String(params.limit));

    const qs = query.toString();
    return this.request<import("@/types").Team[]>(`/teams${qs ? `?${qs}` : ""}`);
  }

  async getTeam(teamId: string): Promise<import("@/types").Team> {
    return this.request<import("@/types").Team>(`/teams/${teamId}`);
  }

  async createTeam(data: {
    name: string;
    sport_id: string;
    city?: string;
    description?: string;
    logo_url?: string;
    is_recruiting?: boolean;
  }): Promise<import("@/types").Team> {
    return this.request<import("@/types").Team>("/teams", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateTeam(
    teamId: string,
    data: {
      name?: string;
      city?: string;
      description?: string;
      logo_url?: string;
      is_recruiting?: boolean;
    }
  ): Promise<import("@/types").Team> {
    return this.request<import("@/types").Team>(`/teams/${teamId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async getTeamMembers(teamId: string): Promise<import("@/types").TeamMember[]> {
    return this.request<import("@/types").TeamMember[]>(`/teams/${teamId}/members`);
  }

  async removeTeamMember(teamId: string, userId: string): Promise<void> {
    return this.request<void>(`/teams/${teamId}/members/${userId}`, {
      method: "DELETE",
    });
  }

  async leaveTeam(teamId: string): Promise<void> {
    return this.request<void>(`/teams/${teamId}/leave`, {
      method: "POST",
    });
  }

  async transferCaptaincy(teamId: string, newCaptainUserId: string): Promise<import("@/types").Team> {
    return this.request<import("@/types").Team>(`/teams/${teamId}/transfer-captaincy`, {
      method: "POST",
      body: JSON.stringify({ new_captain_user_id: newCaptainUserId }),
    });
  }

  // --- Invitations ---
  async invitePlayer(
    teamId: string,
    data: { invitee_id: string; message?: string }
  ): Promise<import("@/types").TeamInvitation> {
    return this.request<import("@/types").TeamInvitation>(`/teams/${teamId}/invitations`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getTeamInvitations(teamId: string): Promise<import("@/types").TeamInvitation[]> {
    return this.request<import("@/types").TeamInvitation[]>(`/teams/${teamId}/invitations`);
  }

  async getMyInvitations(): Promise<import("@/types").TeamInvitation[]> {
    return this.request<import("@/types").TeamInvitation[]>("/invitations/me");
  }

  async respondToInvitation(
    invitationId: string,
    status: "ACCEPTED" | "REJECTED"
  ): Promise<import("@/types").TeamInvitation> {
    return this.request<import("@/types").TeamInvitation>(`/invitations/${invitationId}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
  }

  // --- Membership Requests ---
  async requestToJoinTeam(
    teamId: string,
    data: { message?: string } = {}
  ): Promise<import("@/types").TeamMembershipRequest> {
    return this.request<import("@/types").TeamMembershipRequest>(`/teams/${teamId}/join-requests`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getTeamJoinRequests(teamId: string): Promise<import("@/types").TeamMembershipRequest[]> {
    return this.request<import("@/types").TeamMembershipRequest[]>(`/teams/${teamId}/join-requests`);
  }

  async getMyJoinRequests(): Promise<import("@/types").TeamMembershipRequest[]> {
    return this.request<import("@/types").TeamMembershipRequest[]>("/join-requests/me");
  }

  async respondToJoinRequest(
    teamId: string,
    requestId: string,
    status: "ACCEPTED" | "REJECTED"
  ): Promise<import("@/types").TeamMembershipRequest> {
    return this.request<import("@/types").TeamMembershipRequest>(
      `/teams/${teamId}/join-requests/${requestId}/status`,
      {
        method: "PUT",
        body: JSON.stringify({ status }),
      }
    );
  }

  // --- Match Endpoints ---
  async getMatches(params: {
    sport_id?: string;
    city?: string;
    date_str?: string;
    available_slots_only?: boolean;
    match_type?: string;
    skill_level?: string;
    rule_mode?: string;
    search?: string;
    skip?: number;
    limit?: number;
  } = {}): Promise<import("@/types").Match[]> {
    const query = new URLSearchParams();
    if (params.sport_id) query.append("sport_id", params.sport_id);
    if (params.city) query.append("city", params.city);
    if (params.date_str) query.append("date_str", params.date_str);
    if (params.available_slots_only) query.append("available_slots_only", "true");
    if (params.match_type) query.append("match_type", params.match_type);
    if (params.skill_level) query.append("skill_level", params.skill_level);
    if (params.rule_mode) query.append("rule_mode", params.rule_mode);
    if (params.search) query.append("search", params.search);
    if (params.skip) query.append("skip", String(params.skip));
    if (params.limit) query.append("limit", String(params.limit));

    const qs = query.toString();
    return this.request<import("@/types").Match[]>(`/matches${qs ? `?${qs}` : ""}`);
  }

  async getMatch(matchId: string): Promise<import("@/types").Match> {
    return this.request<import("@/types").Match>(`/matches/${matchId}`);
  }

  async createMatch(data: {
    title: string;
    sport_id: string;
    host_team_id?: string;
    match_type: string;
    match_format: string;
    team_size: number;
    total_slots: number;
    venue_id?: string;
    venue_name: string;
    venue_address?: string;
    city?: string;
    latitude?: number;
    longitude?: number;
    scheduled_start_time: string;
    scheduled_end_time?: string;
    skill_level?: string;
    rule_mode?: string;
    time_limit_minutes?: number | null;
    custom_rules?: Record<string, any> | null;
    rules_or_notes?: string;
  }): Promise<import("@/types").Match> {
    return this.request<import("@/types").Match>("/matches", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateMatch(
    matchId: string,
    data: {
      title?: string;
      venue_id?: string;
      venue_name?: string;
      venue_address?: string;
      city?: string;
      latitude?: number;
      longitude?: number;
      scheduled_start_time?: string;
      rules_or_notes?: string;
    }
  ): Promise<import("@/types").Match> {
    return this.request<import("@/types").Match>(`/matches/${matchId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async updateMatchRules(
    matchId: string,
    data: import("@/types").MatchRulesUpdate
  ): Promise<import("@/types").Match> {
    return this.request<import("@/types").Match>(`/matches/${matchId}/rules`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }


  async joinMatch(
    matchId: string,
    teamSide: string = "UNASSIGNED"
  ): Promise<import("@/types").MatchJoinResponse> {
    return this.request<import("@/types").MatchJoinResponse>(
      `/matches/${matchId}/join?team_side=${teamSide}`,
      { method: "POST" }
    );
  }

  /** Join from a shared link with just a name; signs this browser in as the new guest. */
  async guestJoinMatch(
    matchId: string,
    data: { full_name: string; phone?: string },
    teamSide: string = "UNASSIGNED"
  ): Promise<import("@/types").GuestJoinResponse> {
    const res = await this.request<import("@/types").GuestJoinResponse>(
      `/matches/${matchId}/guest-join?team_side=${teamSide}`,
      { method: "POST", body: JSON.stringify(data) }
    );
    this.setTokens(res.tokens);
    return res;
  }

  async withdrawFromMatch(matchId: string): Promise<void> {
    return this.request<void>(`/matches/${matchId}/withdraw`, {
      method: "POST",
    });
  }

  async removeMatchParticipant(matchId: string, userId: string): Promise<void> {
    return this.request<void>(`/matches/${matchId}/participants/${userId}`, {
      method: "DELETE",
    });
  }

  async cancelMatch(matchId: string): Promise<import("@/types").Match> {
    return this.request<import("@/types").Match>(`/matches/${matchId}/cancel`, {
      method: "POST",
    });
  }

  async sendMatchChallenge(
    matchId: string,
    data: { challenged_team_id: string; message?: string }
  ): Promise<import("@/types").MatchChallenge> {
    return this.request<import("@/types").MatchChallenge>(`/matches/${matchId}/challenges`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async respondToMatchChallenge(
    challengeId: string,
    status: "ACCEPTED" | "REJECTED"
  ): Promise<import("@/types").MatchChallenge> {
    return this.request<import("@/types").MatchChallenge>(
      `/challenges/${challengeId}/status?status=${status}`,
      { method: "PUT" }
    );
  }

  // --- Venues Endpoints ---
  async getVenues(params?: {
    city?: string;
    sport?: string;
    search?: string;
    latitude?: number;
    longitude?: number;
    radius_km?: number;
  }): Promise<import("@/types").Venue[]> {
    const searchParams = new URLSearchParams();
    if (params?.city) searchParams.append("city", params.city);
    if (params?.sport) searchParams.append("sport", params.sport);
    if (params?.search) searchParams.append("search", params.search);
    if (params?.latitude !== undefined && params?.latitude !== null) {
      searchParams.append("latitude", params.latitude.toString());
    }
    if (params?.longitude !== undefined && params?.longitude !== null) {
      searchParams.append("longitude", params.longitude.toString());
    }
    if (params?.radius_km !== undefined && params?.radius_km !== null) {
      searchParams.append("radius_km", params.radius_km.toString());
    }

    const query = searchParams.toString();
    return this.request<import("@/types").Venue[]>(`/venues${query ? `?${query}` : ""}`);
  }

  async getVenue(venueId: string): Promise<import("@/types").Venue> {
    return this.request<import("@/types").Venue>(`/venues/${venueId}`);
  }

  async createVenue(data: Partial<import("@/types").Venue>): Promise<import("@/types").Venue> {
    return this.request<import("@/types").Venue>("/venues", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // --- Cricket Scoring Engine Endpoints ---
  async getCricketLiveScore(matchId: string): Promise<import("@/types").CricketLiveScore> {
    return this.request<import("@/types").CricketLiveScore>(`/matches/${matchId}/cricket/live`);
  }

  async configureCricketMatch(
    matchId: string,
    data: import("@/types").CricketMatchConfigCreate
  ): Promise<import("@/types").CricketLiveScore> {
    return this.request<import("@/types").CricketLiveScore>(`/matches/${matchId}/cricket/config`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async recordCricketBall(
    matchId: string,
    data: import("@/types").CricketBallEventCreate
  ): Promise<import("@/types").CricketLiveScore> {
    return this.request<import("@/types").CricketLiveScore>(`/matches/${matchId}/cricket/ball`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // --- Admin ---
  async getMonitoringSnapshot(): Promise<import("@/types").MonitoringSnapshot> {
    return this.request<import("@/types").MonitoringSnapshot>("/admin/monitoring");
  }

  async startCricketInnings(
    matchId: string,
    data: import("@/types").CricketInningsStart
  ): Promise<import("@/types").CricketLiveScore> {
    return this.request<import("@/types").CricketLiveScore>(`/matches/${matchId}/cricket/innings`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async changeCricketBowler(matchId: string, bowlerId: string): Promise<import("@/types").CricketLiveScore> {
    return this.request<import("@/types").CricketLiveScore>(`/matches/${matchId}/cricket/bowler`, {
      method: "PUT",
      body: JSON.stringify({ bowler_id: bowlerId }),
    });
  }

  async undoCricketBall(matchId: string): Promise<import("@/types").CricketLiveScore> {
    return this.request<import("@/types").CricketLiveScore>(`/matches/${matchId}/cricket/undo`, {
      method: "POST",
    });
  }

  async getCricketScorecard(matchId: string): Promise<import("@/types").CricketFullScorecard> {
    return this.request<import("@/types").CricketFullScorecard>(`/matches/${matchId}/cricket/scorecard`);
  }

  // --- Football Scoring Engine Endpoints ---
  async getFootballLiveScore(matchId: string): Promise<import("@/types").FootballLiveScore> {
    return this.request<import("@/types").FootballLiveScore>(`/matches/${matchId}/football/live`);
  }

  async configureFootballMatch(
    matchId: string,
    data: import("@/types").FootballMatchConfigCreate
  ): Promise<import("@/types").FootballLiveScore> {
    return this.request<import("@/types").FootballLiveScore>(`/matches/${matchId}/football/config`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async sendFootballClockAction(
    matchId: string,
    data: import("@/types").FootballMatchClockAction
  ): Promise<import("@/types").FootballLiveScore> {
    return this.request<import("@/types").FootballLiveScore>(`/matches/${matchId}/football/clock`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async recordFootballEvent(
    matchId: string,
    data: import("@/types").FootballMatchEventCreate
  ): Promise<import("@/types").FootballLiveScore> {
    return this.request<import("@/types").FootballLiveScore>(`/matches/${matchId}/football/events`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async undoFootballEvent(matchId: string): Promise<import("@/types").FootballLiveScore> {
    return this.request<import("@/types").FootballLiveScore>(`/matches/${matchId}/football/undo`, {
      method: "POST",
    });
  }

  // --- Notifications Endpoints ---
  async getNotifications(params?: {
    unread_only?: boolean;
    skip?: number;
    limit?: number;
  }): Promise<import("@/types").NotificationListResponse> {
    const searchParams = new URLSearchParams();
    if (params?.unread_only) searchParams.append("unread_only", "true");
    if (params?.skip) searchParams.append("skip", params.skip.toString());
    if (params?.limit) searchParams.append("limit", params.limit.toString());
    const query = searchParams.toString();
    return this.request<import("@/types").NotificationListResponse>(
      `/notifications${query ? `?${query}` : ""}`
    );
  }

  async getUnreadNotificationCount(): Promise<import("@/types").NotificationUnreadCountResponse> {
    return this.request<import("@/types").NotificationUnreadCountResponse>("/notifications/unread-count");
  }

  async markNotificationAsRead(notificationId: string): Promise<import("@/types").NotificationItem> {
    return this.request<import("@/types").NotificationItem>(`/notifications/${notificationId}/read`, {
      method: "PATCH",
    });
  }

  async markAllNotificationsAsRead(): Promise<{ message: string; marked_read: number }> {
    return this.request<{ message: string; marked_read: number }>("/notifications/mark-all-read", {
      method: "POST",
    });
  }

  // --- Match History & Career Statistics Endpoints ---
  async getUserMatchHistory(userId: string): Promise<import("@/types").PlayerMatchHistoryItem[]> {
    return this.request<import("@/types").PlayerMatchHistoryItem[]>(`/users/${userId}/matches`);
  }

  async getUserCareerStats(
    userId: string,
    filters: { match_format?: string; period?: import("@/types").StatsPeriod } = {}
  ): Promise<import("@/types").PlayerCareerStats> {
    const query = new URLSearchParams();
    if (filters.match_format) query.append("match_format", filters.match_format);
    if (filters.period && filters.period !== "all") query.append("period", filters.period);
    const qs = query.toString();
    return this.request<import("@/types").PlayerCareerStats>(`/users/${userId}/stats${qs ? `?${qs}` : ""}`);
  }

  // --- Tournaments ---
  async checkTournamentCapacity(data: import("@/types").CapacityCheck): Promise<import("@/types").CapacityResult> {
    return this.request<import("@/types").CapacityResult>("/tournaments/capacity-check", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async createTournament(data: import("@/types").TournamentCreate): Promise<import("@/types").Tournament> {
    return this.request<import("@/types").Tournament>("/tournaments", { method: "POST", body: JSON.stringify(data) });
  }

  async updateTournament(
    id: string,
    data: Partial<import("@/types").TournamentSettings>
  ): Promise<import("@/types").Tournament> {
    return this.request<import("@/types").Tournament>(`/tournaments/${id}`, { method: "PUT", body: JSON.stringify(data) });
  }

  async getTournaments(params: { city?: string } = {}): Promise<import("@/types").Tournament[]> {
    const qs = params.city ? `?city=${encodeURIComponent(params.city)}` : "";
    return this.request<import("@/types").Tournament[]>(`/tournaments${qs}`);
  }

  async getMyTournaments(): Promise<import("@/types").Tournament[]> {
    return this.request<import("@/types").Tournament[]>("/tournaments/mine");
  }

  async getTournament(id: string): Promise<import("@/types").Tournament> {
    return this.request<import("@/types").Tournament>(`/tournaments/${id}`);
  }

  async setTournamentStatus(
    id: string,
    status: "REGISTRATION_OPEN" | "REGISTRATION_CLOSED" | "IN_PROGRESS" | "CANCELLED"
  ): Promise<import("@/types").Tournament> {
    return this.request<import("@/types").Tournament>(`/tournaments/${id}/status`, {
      method: "POST",
      body: JSON.stringify({ status }),
    });
  }

  async getTournamentPools(id: string): Promise<import("@/types").PoolsRead> {
    return this.request<import("@/types").PoolsRead>(`/tournaments/${id}/pools`);
  }

  async drawTournamentPools(
    id: string,
    data: { method: import("@/types").DrawMethod; seeds?: Record<string, number>; assignments?: Record<string, string> }
  ): Promise<import("@/types").PoolsRead> {
    return this.request<import("@/types").PoolsRead>(`/tournaments/${id}/pools/draw`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getTournamentFixtures(id: string): Promise<import("@/types").FixturesRead> {
    return this.request<import("@/types").FixturesRead>(`/tournaments/${id}/fixtures`);
  }

  async createTournamentFixtures(
    id: string,
    data: import("@/types").FixturesCreate
  ): Promise<import("@/types").FixturesRead> {
    return this.request<import("@/types").FixturesRead>(`/tournaments/${id}/fixtures`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async clearTournamentFixtures(id: string): Promise<void> {
    return this.request<void>(`/tournaments/${id}/fixtures`, { method: "DELETE" });
  }

  async updateTournamentFixture(
    id: string,
    fixtureId: string,
    data: { scheduled_at?: string; ground?: number }
  ): Promise<import("@/types").FixturesRead> {
    return this.request<import("@/types").FixturesRead>(`/tournaments/${id}/fixtures/${fixtureId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async getTournamentStandings(id: string): Promise<import("@/types").StandingsRead> {
    return this.request<import("@/types").StandingsRead>(`/tournaments/${id}/standings`);
  }

  async getTournamentTeams(id: string): Promise<import("@/types").TournamentTeam[]> {
    return this.request<import("@/types").TournamentTeam[]>(`/tournaments/${id}/teams`);
  }

  async getTournamentTeam(id: string, teamId: string): Promise<import("@/types").TournamentTeam> {
    return this.request<import("@/types").TournamentTeam>(`/tournaments/${id}/teams/${teamId}`);
  }

  async registerTournamentTeam(
    id: string,
    data: { name: string; players?: string }
  ): Promise<{ team: import("@/types").TournamentTeam; players: import("@/types").PlayersAddResult }> {
    return this.request(`/tournaments/${id}/teams`, { method: "POST", body: JSON.stringify(data) });
  }

  async setTournamentTeamStatus(
    id: string,
    teamId: string,
    status: "APPROVED" | "REJECTED"
  ): Promise<import("@/types").TournamentTeam> {
    return this.request<import("@/types").TournamentTeam>(`/tournaments/${id}/teams/${teamId}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
  }

  async withdrawTournamentTeam(id: string, teamId: string): Promise<import("@/types").TournamentTeam> {
    return this.request<import("@/types").TournamentTeam>(`/tournaments/${id}/teams/${teamId}/withdraw`, {
      method: "POST",
    });
  }

  async addTournamentPlayers(id: string, teamId: string, text: string): Promise<import("@/types").PlayersAddResult> {
    return this.request<import("@/types").PlayersAddResult>(`/tournaments/${id}/teams/${teamId}/players`, {
      method: "POST",
      body: JSON.stringify({ text }),
    });
  }

  async updateTournamentPlayer(
    id: string,
    teamId: string,
    playerId: string,
    data: { jersey_number?: number; is_vice_captain?: boolean }
  ): Promise<import("@/types").TournamentTeam> {
    return this.request<import("@/types").TournamentTeam>(`/tournaments/${id}/teams/${teamId}/players/${playerId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async removeTournamentPlayer(id: string, teamId: string, playerId: string): Promise<void> {
    return this.request<void>(`/tournaments/${id}/teams/${teamId}/players/${playerId}`, { method: "DELETE" });
  }

  async getPlayerClaimLink(
    id: string,
    teamId: string,
    playerId: string
  ): Promise<{ token: string; expires_at: string }> {
    return this.request(`/tournaments/${id}/teams/${teamId}/players/${playerId}/claim-link`, { method: "POST" });
  }

  /** Claim a profile from a captain's link; signs the browser in as that player. */
  async claimProfile(data: { token: string; email: string; password: string }): Promise<TokenResponse> {
    const res = await this.request<TokenResponse>("/auth/claim-profile", {
      method: "POST",
      body: JSON.stringify(data),
    });
    this.setTokens(res);
    return res;
  }

  // --- Find Players & Match Requests ---
  async getStrengthTags(sportSlug: string): Promise<import("@/types").StrengthTag[]> {
    return this.request<import("@/types").StrengthTag[]>(`/sports/${sportSlug}/strength-tags`);
  }

  async findPlayers(
    matchId: string,
    filters: import("@/types").FindPlayersFilters = {}
  ): Promise<import("@/types").PlayerCard[]> {
    const query = new URLSearchParams();
    filters.tags?.forEach((t) => query.append("tags", t));
    if (filters.skill_level) query.append("skill_level", filters.skill_level);
    if (filters.max_distance_km) query.append("max_distance_km", String(filters.max_distance_km));
    if (filters.played_with_me) query.append("played_with_me", "true");
    if (filters.available_only) query.append("available_only", "true");
    if (filters.min_rating !== undefined) query.append("min_rating", String(filters.min_rating));
    const qs = query.toString();
    return this.request<import("@/types").PlayerCard[]>(`/matches/${matchId}/find-players${qs ? `?${qs}` : ""}`);
  }

  async sendMatchRequests(
    matchId: string,
    data: { player_ids: string[]; message?: string }
  ): Promise<import("@/types").MatchRequestSendResult> {
    return this.request<import("@/types").MatchRequestSendResult>(`/matches/${matchId}/requests`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getMatchRequests(matchId: string): Promise<import("@/types").MatchRequest[]> {
    return this.request<import("@/types").MatchRequest[]>(`/matches/${matchId}/requests`);
  }

  async cancelMatchRequest(matchId: string, requestId: string): Promise<void> {
    return this.request<void>(`/matches/${matchId}/requests/${requestId}`, { method: "DELETE" });
  }

  async getMyMatchRequests(status?: import("@/types").MatchRequestStatus): Promise<import("@/types").MatchRequest[]> {
    return this.request<import("@/types").MatchRequest[]>(`/match-requests/me${status ? `?status=${status}` : ""}`);
  }

  async respondToMatchRequest(
    requestId: string,
    data: { status: "ACCEPTED" | "DECLINED"; decline_reason?: import("@/types").DeclineReason }
  ): Promise<import("@/types").MatchRequest> {
    return this.request<import("@/types").MatchRequest>(`/match-requests/${requestId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async getMatchPlayerStats(matchId: string): Promise<import("@/types").MatchPlayerStats> {
    return this.request<import("@/types").MatchPlayerStats>(`/matches/${matchId}/player-stats`);
  }

  async getTeamMatchHistory(teamId: string): Promise<import("@/types").TeamMatchHistoryItem[]> {
    return this.request<import("@/types").TeamMatchHistoryItem[]>(`/teams/${teamId}/matches`);
  }

  async getTeamPerformanceStats(teamId: string): Promise<import("@/types").TeamPerformanceStats> {
    return this.request<import("@/types").TeamPerformanceStats>(`/teams/${teamId}/stats`);
  }

  // --- Beta Feedback Endpoint ---
  async submitFeedback(data: import("@/types").FeedbackCreate): Promise<import("@/types").FeedbackResponse> {
    return this.request<import("@/types").FeedbackResponse>("/feedback", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // --- Health Endpoint ---
  async getHealth(): Promise<{ status: string }> {
    return this.request<{ status: string }>("/health");
  }
}



export const api = new ApiClient();
