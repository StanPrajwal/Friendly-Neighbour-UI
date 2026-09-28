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
  async register(data: { email: string; password: string; full_name: string; phone?: string; role?: string }): Promise<TokenResponse> {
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
    }[];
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

  // --- Health Endpoint ---
  async getHealth(): Promise<{ status: string; database: string }> {
    return this.request<{ status: string; database: string }>("/health");
  }
}

export const api = new ApiClient();
