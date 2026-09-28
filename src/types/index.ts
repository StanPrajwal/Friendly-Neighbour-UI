export type UserRole = "PLAYER" | "CAPTAIN" | "ADMIN";

export type SkillLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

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
