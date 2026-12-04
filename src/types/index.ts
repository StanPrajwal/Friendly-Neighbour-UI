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
  /** Up to 3 keys from the sport's strength list, e.g. "fast_bowler" */
  strength_tags?: string[];
  sport?: Sport | null;
}

export interface StrengthTag {
  key: string;
  label: string;
}

export type AvailabilitySlot = "WEEKDAY_MORNING" | "WEEKDAY_EVENING" | "WEEKEND_MORNING" | "WEEKEND_EVENING";

export interface PlayerProfile {
  id: string;
  user_id: string;
  bio?: string | null;
  city?: string | null;
  avatar_url?: string | null;
  preferred_side?: string | null;
  area_label?: string | null;
  sport_preferences: PlayerSportPreference[];
  // "Let organizers find you" (only on your own profile)
  is_discoverable?: boolean;
  accepts_match_requests?: boolean;
  /** Rounded to ~1 km, never shown to others */
  home_lat?: number | null;
  home_lng?: number | null;
  availability?: AvailabilitySlot[];
  created_at: string;
  updated_at: string;
}

/** A findable player as an organizer sees them: never phone, email or exact location. */
export interface PlayerCard {
  user_id: string;
  full_name: string;
  avatar_url?: string | null;
  area_label?: string | null;
  city?: string | null;
  distance_band?: "<2 km" | "2-5 km" | "5-10 km" | "10+ km" | null;
  skill_level?: SkillLevel | null;
  primary_position?: string | null;
  strength_tags: string[];
  matches_played: number;
  rating?: number | null;
  played_with_you: number;
  available_at_match_time: boolean;
  request_status?: MatchRequestStatus | null;
}

export type MatchRequestStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "CANCELLED" | "EXPIRED";
export type DeclineReason = "NOT_FREE" | "TOO_FAR" | "NOT_MY_LEVEL";

export interface MatchRequest {
  id: string;
  match_id: string;
  organizer_id: string;
  organizer_name: string;
  player_id: string;
  player_name: string;
  message?: string | null;
  status: MatchRequestStatus;
  decline_reason?: DeclineReason | null;
  resulting_participant_status?: "CONFIRMED" | "WAITLIST" | null;
  expires_at: string;
  created_at: string;
  responded_at?: string | null;
  match_title: string;
  match_format: string;
  sport_slug?: string | null;
  venue_name: string;
  city?: string | null;
  scheduled_start_time: string;
  available_slots: number;
}

export interface MatchRequestSendResult {
  sent: MatchRequest[];
  skipped: { player_id: string; reason: string }[];
}

export interface FindPlayersFilters {
  tags?: string[];
  skill_level?: SkillLevel;
  max_distance_km?: number;
  played_with_me?: boolean;
  available_only?: boolean;
  min_rating?: number;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  phone?: string | null;
  role: UserRole;
  is_active: boolean;
  /** Joined from a shared link with just a name; email is a placeholder until claimed */
  is_guest?: boolean;
  created_at: string;
  profile?: PlayerProfile | null;
}

/** Another user as the API shows them: no email or phone number */
export type PublicUser = Omit<User, "email" | "phone" | "is_guest">;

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
  /** Set when this match is a tournament fixture: rosters come from the teams */
  tournament?: {
    id: string;
    name: string;
    fixture_number: number;
    pool?: string | null;
    stage: "POOL" | "KNOCKOUT";
  } | null;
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

export interface GuestJoinResponse {
  join: MatchJoinResponse;
  tokens: TokenResponse;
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
  | "SCORE_UPDATE"
  | "MATCH_REQUEST"
  | "MATCH_REQUEST_ACCEPTED"
  | "MATCH_REQUEST_DECLINED";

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

export interface CricketFormItem {
  match_id: string;
  match_date: string;
  match_format: string;
  batted: boolean;
  runs: number;
  balls_faced: number;
  not_out: boolean;
  balls_bowled: number;
  wickets: number;
  runs_conceded: number;
  performance_rating?: number | null;
}

export interface FootballFormItem {
  match_id: string;
  match_date: string;
  match_format: string;
  goals: number;
  assists: number;
  yellow_cards: number;
  red_cards: number;
  performance_rating?: number | null;
}

export interface CricketPlayerStats {
  matches_played: number;
  /** System rating 0-10, recency weighted; null until 3 matches are rated */
  rating: number | null;
  rated_matches: number;
  // Batting
  innings_batted: number;
  not_outs: number;
  total_runs: number;
  balls_faced: number;
  strike_rate: number;
  /** null until the player has been out */
  batting_average: number | null;
  highest_score: number;
  highest_score_not_out: boolean;
  fours: number;
  sixes: number;
  thirties: number;
  fifties: number;
  hundreds: number;
  ducks: number;
  dot_ball_percentage: number;
  boundary_percentage: number;
  // Bowling
  innings_bowled: number;
  balls_bowled: number;
  /** Cricket notation: 12.3 = 12 overs and 3 balls */
  overs_bowled: number;
  maidens: number;
  runs_conceded: number;
  wickets_taken: number;
  best_bowling: string | null;
  bowling_average: number | null;
  bowling_strike_rate: number | null;
  bowling_economy: number;
  bowling_dot_ball_percentage: number;
  wides: number;
  no_balls: number;
  three_wicket_hauls: number;
  // Fielding
  catches: number;
  run_outs: number;
  stumpings: number;
  recent_form: CricketFormItem[];
}

export interface FootballPlayerStats {
  matches_played: number;
  rating: number | null;
  rated_matches: number;
  goals: number;
  penalty_goals: number;
  own_goals: number;
  assists: number;
  goal_contributions: number;
  goals_per_match: number;
  yellow_cards: number;
  red_cards: number;
  substitutions_in: number;
  recent_form: FootballFormItem[];
}

export type StatsPeriod = "all" | "year" | "last10";

export interface PlayerCareerStats {
  user_id: string;
  user_name: string;
  match_format?: string | null;
  period: StatsPeriod;
  /** Formats the player has played, per sport slug */
  formats: Record<string, string[]>;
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
  /** This player's own numbers, e.g. "42* (28) · 2/18 (3 ov) · 1 ct" */
  player_line?: string | null;
  performance_rating?: number | null;
}

export interface MatchPlayerStatLine {
  user_id: string;
  full_name: string;
  line?: string | null;
  performance_rating?: number | null;
}

export interface MatchPlayerStats {
  match_id: string;
  player_of_the_match?: MatchPlayerStatLine | null;
  players: MatchPlayerStatLine[];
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

// --- Tournaments ---
export type TournamentFormat = "KNOCKOUT" | "LEAGUE" | "POOLS_KNOCKOUT";
export type TournamentStatus =
  | "DRAFT"
  | "REGISTRATION_OPEN"
  | "REGISTRATION_CLOSED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";
export type TieResolution = "SUPER_OVER" | "ORGANIZER_DECIDES";
export type TournamentTeamStatus = "PENDING" | "APPROVED" | "WAITLIST" | "REJECTED" | "WITHDRAWN";

export interface TournamentSettings {
  name: string;
  description?: string | null;
  city?: string | null;
  venue_name?: string | null;
  start_date: string;
  end_date: string;
  match_format: string;
  format: TournamentFormat;
  /** Pools format only; 1 = one pool (pools are optional) */
  pool_count?: number | null;
  advance_per_pool?: number | null;
  team_cap: number;
  roster_min: number;
  roster_max: number;
  auto_approve: boolean;
  tie_resolution: TieResolution;
  registration_closes_at?: string | null;
  grounds?: number | null;
  match_days?: number | null;
  slots_per_day?: number | null;
}

export interface TournamentCreate extends TournamentSettings {
  sport_id: string;
}

export interface Tournament extends TournamentSettings {
  id: string;
  sport_id: string;
  organizer_id: string;
  organizer_name: string;
  status: TournamentStatus;
  sport?: Sport | null;
  counts: { approved: number; pending: number; waitlist: number };
  spots_left: number;
  registration_open: boolean;
  created_at: string;
  is_organizer: boolean;
  my_team_id?: string | null;
  /** Schedule settings from the last time fixtures were made */
  first_match_time?: string | null;
  slot_minutes?: number | null;
}

export interface CapacityCheck {
  teams: number;
  format: TournamentFormat;
  pool_count?: number | null;
  advance_per_pool?: number | null;
  grounds?: number | null;
  match_days?: number | null;
  slots_per_day?: number | null;
}

export interface CapacityResult {
  teams: number;
  format: TournamentFormat;
  pool_sizes?: number[] | null;
  pool_matches: number;
  knockout_teams: number;
  knockout_matches: number;
  matches_needed: number;
  slots_available?: number | null;
  /** null until grounds, days and slots are given */
  fits?: boolean | null;
  notes: string[];
  suggested: { format: TournamentFormat; pool_count?: number | null; advance_per_pool?: number | null };
}

export interface TournamentPlayer {
  id: string;
  user_id: string;
  display_name: string;
  /** Only for the team's captain and the organizer */
  phone?: string | null;
  jersey_number?: number | null;
  is_captain: boolean;
  is_vice_captain: boolean;
  /** Has their own account; false = a profile the captain created that the player can claim */
  claimed: boolean;
}

export interface TournamentTeam {
  id: string;
  tournament_id: string;
  name: string;
  status: TournamentTeamStatus;
  captain_id: string;
  captain_name: string;
  registered_at: string;
  player_count: number;
  roster_complete: boolean;
  waitlist_position?: number | null;
  /** Pool letter once the pools are drawn */
  pool?: string | null;
  players?: TournamentPlayer[] | null;
}

export type DrawMethod = "RANDOM" | "SEEDED" | "MANUAL";

export interface PoolTeam {
  id: string;
  name: string;
  seed?: number | null;
  /** Average match rating of the team's rated players */
  rating?: number | null;
}

export interface PoolsRead {
  pools: { name: string; teams: PoolTeam[] }[];
  /** Approved teams not in a pool yet */
  unassigned: PoolTeam[];
  can_draw: boolean;
  fixtures_made: boolean;
}

export interface FixturesCreate {
  /** Local time of the first slot each day, "07:00" */
  first_match_time: string;
  slot_minutes: number;
  grounds: number;
  slots_per_day: number;
}

export interface FixtureSide {
  team_id?: string | null;
  name?: string | null;
  /** Where a knockout side comes from before it is known, e.g. "A1" */
  source?: string | null;
  /** "84/3 (5.4)" or "2" */
  score?: string | null;
}

export interface Fixture {
  id: string;
  number: number;
  stage: "POOL" | "KNOCKOUT";
  pool?: string | null;
  round: number;
  home: FixtureSide;
  away: FixtureSide;
  match_id?: string | null;
  match_status?: MatchStatus | null;
  scheduled_at?: string | null;
  ground?: number | null;
  winner_team_id?: string | null;
  result?: string | null;
}

export interface FixturesRead {
  fixtures: Fixture[];
  warnings: string[];
}

export interface StandingRow {
  team_id: string;
  team_name: string;
  position: number;
  played: number;
  won: number;
  lost: number;
  /** Draws in football */
  tied: number;
  no_result: number;
  points: number;
  scored: number;
  conceded: number;
  net_run_rate?: number | null;
  goal_difference: number;
  /** "W", "L", "T", "N", oldest first */
  form: string[];
  /** Which tie-breaker placed the team, when one was needed */
  note?: string | null;
  in_qualifying_place: boolean;
}

export interface PoolStandings {
  pool: string;
  rows: StandingRow[];
  played: number;
  total: number;
  complete: boolean;
  advance: number;
}

export interface StandingsRead {
  sport: "cricket" | "football";
  pools: PoolStandings[];
}

export interface PlayersAddResult {
  added: TournamentPlayer[];
  skipped: string[];
  warnings: string[];
}
