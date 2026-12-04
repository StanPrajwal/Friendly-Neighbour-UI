"use client";

import React, { useState } from "react";
import { CalendarClock, Play, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { fixtureDay } from "@/lib/tournaments";
import { Fixture, PoolsRead, Tournament } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader } from "@/components/ui/Card";

/** Organizer: turn the pools into a timetable, then start the tournament. Shown until it starts. */
export const ScheduleCard: React.FC<{
  tournament: Tournament;
  pools: PoolsRead;
  fixtures: Fixture[];
  onChanged: () => void;
}> = ({ tournament: t, pools, fixtures, onChanged }) => {
  const [firstMatch, setFirstMatch] = useState(t.first_match_time ?? "07:00");
  const [slotMinutes, setSlotMinutes] = useState(String(t.slot_minutes ?? 60));
  const [grounds, setGrounds] = useState(String(t.grounds ?? 1));
  const [slotsPerDay, setSlotsPerDay] = useState(String(t.slots_per_day ?? 8));
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  const run = async (key: string, fn: () => Promise<unknown>) => {
    setBusy(key);
    setError(null);
    try {
      await fn();
      onChanged();
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Something went wrong.");
    } finally {
      setBusy(null);
    }
  };

  if (t.status !== "REGISTRATION_CLOSED" || t.format === "KNOCKOUT") return null;
  const ready = pools.pools.length > 0 && pools.unassigned.length === 0;
  if (!ready && !pools.fixtures_made) return null;

  if (pools.fixtures_made) {
    const dated = fixtures.filter((f) => f.scheduled_at).map((f) => f.scheduled_at as string).sort();
    const span = dated.length
      ? `${fixtureDay(dated[0])}${fixtureDay(dated[0]) !== fixtureDay(dated[dated.length - 1]) ? ` to ${fixtureDay(dated[dated.length - 1])}` : ""}`
      : "";
    return (
      <Card className="space-y-3">
        <CardHeader
          title="Fixtures are out"
          description={`${fixtures.length} games${span ? ` on ${span}` : ""}. Captains see them on this page. Start the tournament when you're ready to play.`}
        />
        {warnings.map((w) => (
          <p key={w} className="text-xs text-amber-300">
            {w}
          </p>
        ))}
        {error && <p className="text-xs text-red-400">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            isLoading={busy === "start"}
            onClick={() => run("start", () => api.setTournamentStatus(t.id, "IN_PROGRESS"))}
          >
            <Play className="w-3.5 h-3.5 mr-1" /> Start tournament
          </Button>
          <Button
            size="sm"
            variant="outline"
            isLoading={busy === "clear"}
            onClick={() =>
              confirm("Delete all fixtures? You can then redraw the pools and make new ones.") &&
              run("clear", async () => {
                await api.clearTournamentFixtures(t.id);
                setWarnings([]);
              })
            }
          >
            <Trash2 className="w-3.5 h-3.5 mr-1" /> Clear fixtures
          </Button>
        </div>
        <p className="text-[11px] text-zinc-500">
          Once started, teams and fixtures are fixed. You can still move a game to another time or ground.
        </p>
      </Card>
    );
  }

  const make = () =>
    run("make", async () => {
      const res = await api.createTournamentFixtures(t.id, {
        first_match_time: firstMatch,
        slot_minutes: Number(slotMinutes),
        grounds: Number(grounds),
        slots_per_day: Number(slotsPerDay),
      });
      setWarnings(res.warnings);
    });

  return (
    <Card className="space-y-3">
      <CardHeader
        title="Make the fixtures"
        description="Everyone in a pool plays everyone once. Games are spread over your grounds and time slots, starting on day 1, and teams get a break between games where possible."
      />
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          make();
        }}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Input label="First game" type="time" value={firstMatch} onChange={(e) => setFirstMatch(e.target.value)} required />
          <Input
            label="Minutes per game"
            type="number"
            min={15}
            max={600}
            value={slotMinutes}
            onChange={(e) => setSlotMinutes(e.target.value)}
            helperText="Start to next start"
            required
          />
          <Input label="Grounds" type="number" min={1} max={50} value={grounds} onChange={(e) => setGrounds(e.target.value)} required />
          <Input
            label="Games per ground a day"
            type="number"
            min={1}
            max={48}
            value={slotsPerDay}
            onChange={(e) => setSlotsPerDay(e.target.value)}
            required
          />
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
        <Button size="sm" type="submit" isLoading={busy === "make"}>
          <CalendarClock className="w-3.5 h-3.5 mr-1" /> Make fixtures
        </Button>
      </form>
    </Card>
  );
};
