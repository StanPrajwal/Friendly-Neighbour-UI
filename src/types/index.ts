export type UserRole = "PLAYER" | "CAPTAIN" | "ADMIN";

export type SkillLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

export type TeamRole = "CAPTAIN" | "VICE_CAPTAIN" | "MEMBER";

export type RequestStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED";

export type MatchType = "LOOKING_FOR_PLAYERS" | "LOOKING_FOR_OPPONENT" | "OPEN_COMMUNITY";

export type MatchStatus = "DRAFT" | "OPEN" | "FULL" | "LIVE" | "COMPLETED" | "CANCELLED";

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
