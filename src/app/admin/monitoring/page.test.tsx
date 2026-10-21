import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MonitoringSnapshot, User } from "@/types";

const authState: { user: User | null; isLoading: boolean } = { user: null, isLoading: false };

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => authState,
}));

vi.mock("@/lib/api", () => ({
  api: { getMonitoringSnapshot: vi.fn() },
}));

import { api } from "@/lib/api";
import AdminMonitoringPage from "./page";
import { formatRelative, formatUptime } from "@/components/admin/MonitoringDashboard";

const userWithRole = (role: User["role"]): User => ({
  id: "u1",
  email: "ops@example.com",
  full_name: "Ops",
  role,
  is_active: true,
  created_at: "2026-10-21T00:00:00Z",
});

const snapshot: MonitoringSnapshot = {
  status: "ok",
  environment: "development",
  generated_at: "2026-10-21T12:00:00Z",
  uptime_seconds: 3725,
  database: { ok: true, dialect: "sqlite", latency_ms: 1.42 },
  requests: { total: 200, by_status_class: { "2xx": 180, "3xx": 0, "4xx": 16, "5xx": 4 }, avg_latency_ms: 12.5 },
  websockets: {
    total_connections: 3,
    matches: [{ match_id: "m1", sport: "cricket", title: "Sunday Box Cricket", status: "LIVE", connections: 3 }],
  },
  rate_limits: [
    { name: "auth", requests_per_minute: 15, hits: 7, last_hit_at: "2026-10-21T11:59:30Z", tracked_clients: 2 },
    { name: "feedback", requests_per_minute: 10, hits: 0, last_hit_at: null, tracked_clients: 0 },
  ],
  recent_errors: [
    {
      occurred_at: "2026-10-21T11:58:00Z",
      method: "POST",
      path: "/api/v1/matches/m1/cricket/ball",
      status_code: 500,
      error_type: "OperationalError",
      message: "database is locked",
    },
  ],
};

describe("AdminMonitoringPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authState.user = null;
    authState.isLoading = false;
  });
  afterEach(cleanup);

  it("blocks non-admins without calling the API", () => {
    authState.user = userWithRole("CAPTAIN");
    render(<AdminMonitoringPage />);

    expect(screen.getByText("Admins only")).toBeTruthy();
    expect(api.getMonitoringSnapshot).not.toHaveBeenCalled();
  });

  it("shows health, live viewers, rate limits and recent errors for admins", async () => {
    authState.user = userWithRole("ADMIN");
    vi.mocked(api.getMonitoringSnapshot).mockResolvedValue(snapshot);

    render(<AdminMonitoringPage />);

    expect(await screen.findByText("Healthy")).toBeTruthy();
    expect(screen.getByText("1.42 ms")).toBeTruthy();
    expect(screen.getByText(/2\.0% 5xx/)).toBeTruthy();

    const matchLink = screen.getByRole("link", { name: "Sunday Box Cricket" });
    expect(matchLink.getAttribute("href")).toBe("/matches/m1");

    expect(screen.getByText("auth")).toBeTruthy();
    expect(screen.getByText("7")).toBeTruthy();
    expect(screen.getByText("POST /api/v1/matches/m1/cricket/ball")).toBeTruthy();
    expect(screen.getByText("OperationalError")).toBeTruthy();
    expect(screen.getByText("database is locked")).toBeTruthy();
  });

  it("shows a degraded state when the database is down", async () => {
    authState.user = userWithRole("ADMIN");
    vi.mocked(api.getMonitoringSnapshot).mockResolvedValue({
      ...snapshot,
      status: "degraded",
      database: { ok: false, dialect: "postgresql", error: "ConnectionRefusedError" },
      recent_errors: [],
    });

    render(<AdminMonitoringPage />);

    expect(await screen.findByText("Degraded")).toBeTruthy();
    expect(screen.getByText("Unreachable")).toBeTruthy();
    expect(screen.getByText("postgresql · ConnectionRefusedError")).toBeTruthy();
    expect(screen.getByText(/No server errors/)).toBeTruthy();
  });

  it("shows an error when the snapshot cannot be loaded", async () => {
    authState.user = userWithRole("ADMIN");
    vi.mocked(api.getMonitoringSnapshot).mockRejectedValue(new Error("Action requires one of the following roles"));

    render(<AdminMonitoringPage />);

    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Action requires"));
  });
});

describe("formatting helpers", () => {
  it("formats uptime compactly", () => {
    expect(formatUptime(42)).toBe("42s");
    expect(formatUptime(125)).toBe("2m 5s");
    expect(formatUptime(3725)).toBe("1h 2m");
    expect(formatUptime(90000)).toBe("1d 1h");
  });

  it("formats relative times", () => {
    const now = Date.parse("2026-10-21T12:00:00Z");
    expect(formatRelative("2026-10-21T11:59:30Z", now)).toBe("30s ago");
    expect(formatRelative("2026-10-21T11:30:00Z", now)).toBe("30m ago");
    expect(formatRelative("2026-10-21T09:00:00Z", now)).toBe("3h ago");
  });
});
