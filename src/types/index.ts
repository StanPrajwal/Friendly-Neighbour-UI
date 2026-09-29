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

export interface TeamMember {
  id: string;
  team_id: string;
  user_id: string;
  role: TeamRole;
  joined_at: string;
  user?: User | null;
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
  captain?: User | null;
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
  inviter?: User | null;
  invitee?: User | null;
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
  user?: User | null;
}

export interface MatchParticipant {
  id: string;
  match_id: string;
  user_id: string;
  team_side: string;
  status: ParticipantStatus;
  joined_at: string;
  user?: User | null;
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
  creator?: User | null;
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

