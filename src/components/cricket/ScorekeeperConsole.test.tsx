import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CricketLiveScore, User } from "@/types";

vi.mock("@/lib/api", () => ({
  api: {
    recordCricketBall: vi.fn(),
    undoCricketBall: vi.fn(),
    changeCricketBowler: vi.fn(),
    startCricketInnings: vi.fn(),
  },
}));

import { api } from "@/lib/api";
import { ScorekeeperConsole } from "./ScorekeeperConsole";

const player = (id: string, name: string): User => ({
  id,
  email: `${id}@example.com`,
  full_name: name,
  role: "PLAYER",
  is_active: true,
  created_at: "2026-10-21T00:00:00Z",
});

const players = [
  player("p1", "Opening Striker"),
  player("p2", "Opening NonStriker"),
  player("p3", "Strike Bowler"),
  player("p4", "Second Bowler"),
  player("p5", "Number Three"),
];
const participants = players.map((user) => ({ user }));

const baseScore = (overrides: Partial<CricketLiveScore> = {}): CricketLiveScore => ({
  match_id: "m1",
  innings_number: 1,
  total_runs: 0,
  total_wickets: 0,
  overs_completed: "0.0",
  legal_balls_bowled: 0,
  max_overs: 5,
  max_wickets: 3,
  current_run_rate: 0,
  striker: { user_id: "p1", name: "Opening Striker", runs: 0, balls: 0, fours: 0, sixes: 0, strike_rate: 0, is_striker: true },
  non_striker: { user_id: "p2", name: "Opening NonStriker", runs: 0, balls: 0, fours: 0, sixes: 0, strike_rate: 0, is_striker: false },
  current_bowler: { user_id: "p3", name: "Strike Bowler", overs: "0.0", maidens: 0, runs_conceded: 0, wickets: 0, economy: 0 },
  recent_deliveries: [],
  is_innings_completed: false,
  is_match_completed: false,
  is_configured: true,
  wide_penalty_runs: 1,
  no_ball_penalty_runs: 1,
  awaiting_next_innings: false,
  awaiting_next_bowler: false,
  ...overrides,
});

describe("ScorekeeperConsole", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(cleanup);

  it("prompts for the next bowler at the end of an over and sends the choice to the API", async () => {
    const over = baseScore({ legal_balls_bowled: 6, overs_completed: "1.0", awaiting_next_bowler: true });
    const changed = baseScore({ legal_balls_bowled: 6, overs_completed: "1.0" });
    vi.mocked(api.changeCricketBowler).mockResolvedValue(changed);
    const onScoreUpdated = vi.fn();

    render(<ScorekeeperConsole matchId="m1" liveScore={over} participants={participants} onScoreUpdated={onScoreUpdated} />);

    expect(screen.getByText(/Over Completed/)).toBeTruthy();
    const select = screen.getByRole("combobox");
    // Current bowler and both batsmen are not offered
    const offered = Array.from((select as HTMLSelectElement).options).map((o) => o.value);
    expect(offered).toEqual(["", "p4", "p5"]);

    fireEvent.change(select, { target: { value: "p4" } });
    fireEvent.click(screen.getByRole("button", { name: /Start Next Over/ }));

    await waitFor(() => expect(api.changeCricketBowler).toHaveBeenCalledWith("m1", "p4"));
    expect(onScoreUpdated).toHaveBeenCalledWith(changed);
  });

  it("lets the scorer keep the current bowler without calling the API", () => {
    const over = baseScore({ legal_balls_bowled: 6, overs_completed: "1.0", awaiting_next_bowler: true });
    render(<ScorekeeperConsole matchId="m1" liveScore={over} participants={participants} onScoreUpdated={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: /Keep Current Bowler/ }));

    expect(screen.queryByText(/Over Completed/)).toBeNull();
    expect(api.changeCricketBowler).not.toHaveBeenCalled();
  });

  it("does not prompt for a bowler mid-over", () => {
    render(
      <ScorekeeperConsole
        matchId="m1"
        liveScore={baseScore({ legal_balls_bowled: 3 })}
        participants={participants}
        onScoreUpdated={vi.fn()}
      />
    );
    expect(screen.queryByText(/Over Completed/)).toBeNull();
  });

  it("shows the innings break form and starts the next innings", async () => {
    const inningsOver = baseScore({
      total_runs: 14,
      legal_balls_bowled: 6,
      overs_completed: "1.0",
      is_innings_completed: true,
      awaiting_next_innings: true,
    });
    const started = baseScore({ innings_number: 2, target_runs: 15 });
    vi.mocked(api.startCricketInnings).mockResolvedValue(started);
    const onScoreUpdated = vi.fn();

    render(<ScorekeeperConsole matchId="m1" liveScore={inningsOver} participants={participants} onScoreUpdated={onScoreUpdated} />);

    expect(screen.getByText(/needs 15 to win/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/Opening Striker/), { target: { value: "p3" } });
    fireEvent.change(screen.getByLabelText(/Opening Non-Striker/), { target: { value: "p4" } });
    fireEvent.change(screen.getByLabelText(/Opening Bowler/), { target: { value: "p1" } });
    fireEvent.click(screen.getByRole("button", { name: /Start Innings 2/ }));

    await waitFor(() =>
      expect(api.startCricketInnings).toHaveBeenCalledWith("m1", {
        striker_id: "p3",
        non_striker_id: "p4",
        bowler_id: "p1",
      })
    );
    expect(onScoreUpdated).toHaveBeenCalledWith(started);
  });

  it("sends the match's configured wide and no-ball penalty", async () => {
    vi.mocked(api.recordCricketBall).mockResolvedValue(baseScore());
    render(
      <ScorekeeperConsole
        matchId="m1"
        liveScore={baseScore({ wide_penalty_runs: 2, no_ball_penalty_runs: 1 })}
        participants={participants}
        onScoreUpdated={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Wide (+2)" }));
    await waitFor(() =>
      expect(api.recordCricketBall).toHaveBeenCalledWith("m1", { runs_off_bat: 0, extras_type: "WIDE", extras_runs: 2 })
    );

    fireEvent.click(screen.getByRole("button", { name: "No Ball (+1)" }));
    await waitFor(() =>
      expect(api.recordCricketBall).toHaveBeenCalledWith("m1", { runs_off_bat: 0, extras_type: "NO_BALL", extras_runs: 1 })
    );
  });

  it("renders nothing once the match is completed", () => {
    const { container } = render(
      <ScorekeeperConsole
        matchId="m1"
        liveScore={baseScore({ is_innings_completed: true, is_match_completed: true })}
        participants={participants}
        onScoreUpdated={vi.fn()}
      />
    );
    expect(container.innerHTML).toBe("");
  });
});
