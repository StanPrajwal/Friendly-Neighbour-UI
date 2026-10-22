export type UserRole = "PLAYER" | "CAPTAIN" | "ADMIN";

export type SkillLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

export type TeamRole = "CAPTAIN" | "VICE_CAPTAIN" | "MEMBER";

export type RequestStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED";

export type MatchType = "LOOKING_FOR_PLAYERS" | "LOOKING_FOR_OPPONENT" | "OPEN_COMMUNITY";

export type MatchStatus = "DRAFT" | "OPEN" | "FULL" | "LIVE" | "COMPLETED" | "CANCELLED";

export type RuleMode = "STANDARD" | "CASUAL";

export type ParticipantStatus = "CONFIRMED" | "WAITLIST" | "WITHDRAWN";

export type ChallengeStatus = "SENT" | "ACCEPTED" | "REJECTED" | "WITHDRAWN" | "EXPIRED";

export interface Sport {
  id: string;
  name: string;
  slug: string;
  icon_url?: string | null;
  description?: string | null;
  created_at?: string;
}

export interface PlayerSportPreference {
  id?: string;
  sport_id: string;
  skill_level: SkillLevel;
  primary_position?: string | null;
  secondary_position?: string | null;
  sport?: Sport | null;
}

export interface PlayerProfile {
  id: string;
  user_id: string;
  bio?: string | null;
  city?: string | null;
  avatar_url?: string | null;
  preferred_side?: string | null;
  sport_preferences: PlayerSportPreference[];
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  phone?: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  profile?: PlayerProfile | null;
}

/** Another user as the API shows them: no email or phone number */
export type PublicUser = Omit<User, "email" | "phone">;

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  role: TeamRole;
  joined_at: string;
  user?: PublicUser | null;
}

export interface Team {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  sport_id: string;
  captain_id: string;
  city?: string | null;
  logo_url?: string | null;
  is_recruiting: boolean;
  created_at: string;
  updated_at: string;
  sport?: Sport | null;
  captain?: PublicUser | null;
  members: TeamMember[];
  member_count: number;
}

export interface TeamInvitation {
  id: string;
  team_id: string;
  inviter_id: string;
  invitee_id: string;
  message?: string | null;
  status: RequestStatus;
  created_at: string;
  responded_at?: string | null;
  team?: Team | null;
  inviter?: PublicUser | null;
  invitee?: PublicUser | null;
}

export interface TeamMembershipRequest {
  id: string;
  team_id: string;
  user_id: string;
  message?: string | null;
  status: RequestStatus;
  created_at: string;
  responded_at?: string | null;
  team?: Team | null;
  user?: PublicUser | null;
}

export interface MatchParticipant {
  id: string;
  match_id: string;
  user_id: string;
  team_side: string;
  status: ParticipantStatus;
  joined_at: string;
  user?: PublicUser | null;
}

export interface MatchChallenge {
  id: string;
  match_id: string;
  challenger_team_id: string;
  challenged_team_id: string;
  status: ChallengeStatus;
  message?: string | null;
  created_at: string;
  responded_at?: string | null;
  challenger_team?: Team | null;
  challenged_team?: Team | null;
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  supported_sports: string[];
  amenities: string[];
  external_provider_id?: string | null;
  description?: string | null;
  is_verified: boolean;
  distance_km?: number | null;
  created_at: string;
  updated_at: string;
}

export interface Match {
  id: string;
  title: string;
  sport_id: string;
  creator_id: string;
  host_team_id?: string | null;
  opposing_team_id?: string | null;
  match_type: MatchType;
  status: MatchStatus;
  match_format: string;
  team_size: number;
  total_slots: number;
  available_slots: number;
  venue_id?: string | null;
  venue_name: string;
  venue_address?: string | null;
  city?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  scheduled_start_time: string;
  scheduled_end_time?: string | null;
  skill_level: string;
  rule_mode: RuleMode;
  time_limit_minutes?: number | null;
  custom_rules?: Record<string, any> | null;
  rules_or_notes?: string | null;
  created_at: string;
  updated_at: string;
  sport?: Sport | null;
  creator?: PublicUser | null;
  venue?: Venue | null;
  host_team?: Team | null;
  opposing_team?: Team | null;
  participants: MatchParticipant[];
  participant_count: number;
}

export interface MatchCreate {
  title: string;
  sport_id: string;
  match_type: MatchType;
  match_format: string;
  team_size: number;
  total_slots: number;
  venue_id?: string | null;
  venue_name: string;
  venue_address?: string | null;
  city?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  scheduled_start_time: string;
  scheduled_end_time?: string | null;
  skill_level: string;
  rule_mode?: RuleMode;
  time_limit_minutes?: number | null;
  custom_rules?: Record<string, any> | null;
  rules_or_notes?: string | null;
  host_team_id?: string | null;
  opposing_team_id?: string | null;
}

export interface MatchRulesUpdate {
  rule_mode: RuleMode;
  match_format?: string;
  team_size?: number;
  total_slots?: number;
  time_limit_minutes?: number | null;
  custom_rules?: Record<string, any> | null;
  rules_or_notes?: string | null;
}


export interface MatchJoinResponse {
  message: string;
  match_id: string;
  participant: MatchParticipant;
  remaining_slots: number;
  match_status: MatchStatus;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown> | null;
}

// --- Cricket Scoring Engine Types ---
export type TossDecision = "BAT" | "BOWL";
export type ExtrasType = "NONE" | "WIDE" | "NO_BALL" | "BYE" | "LEG_BYE" | "PENALTY";
export type DismissalType =
  | "BOWLED"
  | "CAUGHT"
  | "LBW"
  | "RUN_OUT"
  | "STUMPED"
  | "HIT_WICKET"
  | "RETIRED_HURT";

export interface CricketMatchConfigCreate {
  overs_per_innings: number;
  wickets_per_innings: number;
  total_innings: number;
  toss_winner_team_id?: string | null;
  toss_decision?: TossDecision | null;
  batting_team_id?: string | null;
  bowling_team_id?: string | null;
  opening_striker_id: string;
  opening_non_striker_id: string;
  opening_bowler_id: string;
  allowed_scorekeeper_ids?: string[];
  wide_penalty_runs?: number;
  no_ball_penalty_runs?: number;
  reball_on_wide?: boolean;
  reball_on_no_ball?: boolean;
}

export interface CricketBallEventCreate {
  runs_off_bat: number;
  extras_type?: ExtrasType;
  extras_runs?: number;
  is_wicket?: boolean;
  dismissal_type?: DismissalType | null;
  dismissed_player_id?: string | null;
  fielder_id?: string | null;
  incoming_batsman_id?: string | null;
  next_bowler_id?: string | null;
}

export interface CricketLiveBatsman {
  user_id: string;
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strike_rate: number;
  is_striker: boolean;
}

export interface CricketLiveBowler {
  user_id: string;
  name: string;
  overs: string;
  maidens: number;
  runs_conceded: number;
  wickets: number;
  economy: number;
}

export interface CricketDeliveryBadge {
  sequence: number;
  over: number;
  ball: number;
  label: string;
  runs: number;
  is_wicket: boolean;
  is_extra: boolean;
}

export interface CricketLiveScore {
  match_id: string;
  innings_number: number;
  batting_team_name?: string | null;
  bowling_team_name?: string | null;
  total_runs: number;
  total_wickets: number;
  overs_completed: string;
  legal_balls_bowled: number;
  max_overs: number;
  max_wickets: number;
  current_run_rate: number;
  target_runs?: number | null;
  required_run_rate?: number | null;
  striker?: CricketLiveBatsman | null;
  non_striker?: CricketLiveBatsman | null;
  current_bowler?: CricketLiveBowler | null;
  recent_deliveries: CricketDeliveryBadge[];
  is_innings_completed: boolean;
  is_match_completed: boolean;
  match_result?: string | null;
  is_configured: boolean;
  wide_penalty_runs: number;
  no_ball_penalty_runs: number;
  awaiting_next_innings: boolean;
  awaiting_next_bowler: boolean;
}

export interface CricketInningsStart {
  striker_id: string;
  non_striker_id: string;
  bowler_id: string;
}

export interface CricketBattingScorecardEntry {
  user_id: string;
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strike_rate: number;
  dismissal: string;
}

export interface CricketBowlingScorecardEntry {
  user_id: string;
  name: string;
  overs: string;
  maidens: number;
  runs: number;
  wickets: number;
  wides: number;
  no_balls: number;
  economy: number;
}

export interface CricketInningsScorecard {
  innings_number: number;
  batting_team_name?: string | null;
  bowling_team_name?: string | null;
  total_runs: number;
  total_wickets: number;
  overs: string;
  extras: {
    total: number;
    wides: number;
    no_balls: number;
    byes: number;
    leg_byes: number;
    penalty: number;
  };
  batting: CricketBattingScorecardEntry[];
  bowling: CricketBowlingScorecardEntry[];
}

export interface CricketFullScorecard {
  match_id: string;
  match_title: string;
  match_result?: string | null;
  innings: CricketInningsScorecard[];
}

// --- Football Scoring Engine Types ---
export type MatchPeriod =
  | "PRE_MATCH"
  | "FIRST_HALF"
  | "HALF_TIME"
  | "SECOND_HALF"
  | "EXTRA_TIME_1"
  | "EXTRA_TIME_BREAK"
  | "EXTRA_TIME_2"
  | "PENALTY_SHOOTOUT"
  | "FULL_TIME";

export type ClockStatus = "STOPPED" | "RUNNING" | "PAUSED";

export type FootballEventType =
  | "GOAL"
  | "OWN_GOAL"
  | "YELLOW_CARD"
  | "RED_CARD"
  | "SUBSTITUTION"
  | "PENALTY_SHOOTOUT_KICK"
  | "PERIOD_TRANSITION";

export type FootballTeamSide = "TEAM_A" | "TEAM_B";

export interface FootballMatchConfigCreate {
  half_duration_minutes: number;
  halves_count: number;
  extra_time_enabled: boolean;
  extra_time_half_minutes: number;
  penalty_shootout_enabled: boolean;
  max_substitutions?: number | null;
  team_a_name: string;
  team_b_name: string;
  allowed_scorekeeper_ids?: string[];
}

export interface FootballMatchClockAction {
  action: "START" | "PAUSE" | "RESUME" | "END_PERIOD" | "START_NEXT_PERIOD" | "FULL_TIME" | "ADJUST_TIME";
  adjust_minute?: number | null;
  stoppage_time_minutes?: number | null;
}

export interface FootballMatchEventCreate {
  event_type: FootballEventType;
  team_side?: FootballTeamSide | null;
  player_id?: string | null;
  secondary_player_id?: string | null;
  notes?: string | null;
  is_shootout?: boolean;
  shootout_scored?: boolean | null;
}

export interface FootballEvent {
  id: string;
  sequence_number: number;
  event_type: FootballEventType;
  period: MatchPeriod;
  team_side?: FootballTeamSide | null;
  match_minute: number;
  stoppage_minute?: number | null;
  display_minute: string;
  player_id?: string | null;
  player_name?: string | null;
  secondary_player_id?: string | null;
  secondary_player_name?: string | null;
  notes?: string | null;
  is_shootout: boolean;
  shootout_scored?: boolean | null;
  is_undone: boolean;
  scorekeeper_id: string;
  created_at: string;
}

export interface FootballClock {
  period: MatchPeriod;
  status: ClockStatus;
  current_seconds: number;
  current_minute: number;
  display_time: string;
  is_running: boolean;
  stoppage_time_minutes: number;
}

export interface FootballLiveScore {
  match_id: string;
  match_title: string;
  team_a_name: string;
  team_b_name: string;
  team_a_score: number;
  team_b_score: number;
  team_a_shootout_score: number;
  team_b_shootout_score: number;
  clock: FootballClock;
  recent_events: FootballEvent[];
  team_a_events: FootballEvent[];
  team_b_events: FootballEvent[];
  is_match_completed: boolean;
  final_result?: string | null;
  is_configured: boolean;
}

// --- Notifications, Match History & Career Stats Types ---
export type NotificationType =
  | "TEAM_INVITATION"
  | "MEMBERSHIP_REQUEST"
  | "MATCH_CHALLENGE"
  | "MATCH_ACCEPTANCE"
  | "MATCH_CANCELLATION"
  | "MATCH_DETAILS_UPDATED"
  | "UPCOMING_MATCH_REMINDER"
  | "MATCH_COMPLETED"
  | "SCORE_UPDATE";

export interface NotificationItem {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any> | null;
  is_read: boolean;
  read_at?: string | null;
  created_at: string;
}

export interface NotificationListResponse {
  items: NotificationItem[];
  total: number;
  unread_count: number;
}

export interface NotificationUnreadCountResponse {
  unread_count: number;
}

export interface CricketPlayerStats {
  matches_played: number;
  innings_batted: number;
  total_runs: number;
  balls_faced: number;
  strike_rate: number;
  fours: number;
  sixes: number;
  highest_score: number;
  overs_bowled: number;
  wickets_taken: number;
  runs_conceded: number;
  bowling_economy: number;
}

export interface FootballPlayerStats {
  matches_played: number;
  goals: number;
  own_goals: number;
  yellow_cards: number;
  red_cards: number;
  substitutions_in: number;
}

export interface PlayerCareerStats {
  user_id: string;
  user_name: string;
  cricket: CricketPlayerStats;
  football: FootballPlayerStats;
}

export interface PlayerMatchHistoryItem {
  match_id: string;
  title: string;
  sport_name: string;
  sport_slug: string;
  match_type: string;
  match_format: string;
  venue_name: string;
  city?: string | null;
  scheduled_start_time: string;
  status: string;
  team_side?: string | null;
  score_summary?: string | null;
  final_result?: string | null;
  has_scorecard: boolean;
}

export interface TeamMatchHistoryItem {
  match_id: string;
  title: string;
  sport_name: string;
  sport_slug: string;
  opponent_team_name?: string | null;
  venue_name: string;
  city?: string | null;
  scheduled_start_time: string;
  status: string;
  score_summary?: string | null;
  result?: string | null;
}

export interface TeamPerformanceStats {
  team_id: string;
  team_name: string;
  matches_played: number;
  wins: number;
  losses: number;
  draws: number;
}

// --- Beta Feedback Types ---
export interface FeedbackCreate {
  category: string;
  title: string;
  message: string;
  contact_email?: string | null;
}

export interface FeedbackResponse {
  id: string;
  user_id?: string | null;
  category: string;
  title: string;
  message: string;
  contact_email?: string | null;
  created_at: string;
}


// --- Admin monitoring ---
export interface MonitoringDatabaseHealth {
  ok: boolean;
  dialect: string;
  latency_ms?: number | null;
  error?: string | null;
}

export interface MonitoringLiveMatch {
  match_id: string;
  sport: "cricket" | "football";
  title?: string | null;
  status?: string | null;
  connections: number;
}

export interface MonitoringRateLimiter {
  name: string;
  requests_per_minute: number;
  hits: number;
  last_hit_at?: string | null;
  tracked_clients: number;
}

export interface MonitoringRecentError {
  occurred_at: string;
  method: string;
  path: string;
  status_code: number;
  error_type: string;
  message?: string | null;
}

export interface MonitoringSnapshot {
  status: "ok" | "degraded";
  environment: string;
  generated_at: string;
  uptime_seconds: number;
  database: MonitoringDatabaseHealth;
  requests: {
    total: number;
    by_status_class: Record<string, number>;
    avg_latency_ms: number;
  };
  websockets: {
    total_connections: number;
    matches: MonitoringLiveMatch[];
  };
  rate_limits: MonitoringRateLimiter[];
  recent_errors: MonitoringRecentError[];
}
