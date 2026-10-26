"use client";

import React, { useState } from "react";
import { CheckCircle, LocateFixed, Radar } from "lucide-react";
import { api } from "@/lib/api";
import { AvailabilitySlot, PlayerProfile } from "@/types";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const SLOTS: { value: AvailabilitySlot; label: string }[] = [
  { value: "WEEKDAY_MORNING", label: "Weekday mornings" },
  { value: "WEEKDAY_EVENING", label: "Weekday evenings" },
  { value: "WEEKEND_MORNING", label: "Weekend mornings" },
  { value: "WEEKEND_EVENING", label: "Weekend evenings" },
];

const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label: string; hint: string }> = ({
  checked,
  onChange,
  label,
  hint,
}) => (
  <label className="flex items-start justify-between gap-3 cursor-pointer">
    <span>
      <span className="block text-sm font-semibold text-zinc-200">{label}</span>
      <span className="block text-xs text-zinc-400">{hint}</span>
    </span>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="mt-1 w-4 h-4 accent-emerald-500 shrink-0"
    />
  </label>
);

/** "Let organizers find you": opt-in discovery, area, rough location and usual free times. */
export const FindableSettingsCard: React.FC<{
  profile: PlayerProfile;
  isGuest: boolean;
  onSaved: () => Promise<void>;
}> = ({ profile, isGuest, onSaved }) => {
  // The parent remounts this card (key) when the saved profile changes, so start from it
  const [discoverable, setDiscoverable] = useState(!!profile.is_discoverable);
  const [acceptsRequests, setAcceptsRequests] = useState(profile.accepts_match_requests ?? true);
  const [area, setArea] = useState(profile.area_label || "");
  const [availability, setAvailability] = useState<AvailabilitySlot[]>(profile.availability || []);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [clearLocation, setClearLocation] = useState(false);
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const hasSavedLocation = profile.home_lat != null && !clearLocation;

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setMessage({ ok: false, text: "This browser can't share a location." });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setClearLocation(false);
        setLocating(false);
      },
      () => {
        setMessage({ ok: false, text: "Location permission was not given." });
        setLocating(false);
      },
      { maximumAge: 600000, timeout: 15000 }
    );
  };

  const toggleSlot = (slot: AvailabilitySlot) =>
    setAvailability((prev) => (prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]));

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await api.updateProfile({
        is_discoverable: discoverable,
        accepts_match_requests: acceptsRequests,
        area_label: area,
        availability,
        ...(location ? { home_lat: location.lat, home_lng: location.lng } : {}),
        ...(clearLocation ? { clear_home_location: true } : {}),
      });
      await onSaved();
      setMessage({ ok: true, text: "Saved." });
    } catch (err: unknown) {
      setMessage({ ok: false, text: (err as { message?: string }).message || "Could not save." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Let organizers find you"
        description="Get asked to matches near you that need your strengths. Off until you turn it on."
      />
      {isGuest ? (
        <p className="text-xs text-amber-300">Save your account first (email and password) to be findable.</p>
      ) : (
        <div className="space-y-4">
          <Toggle
            checked={discoverable}
            onChange={setDiscoverable}
            label="Show me in Find players"
            hint="Organizers see your name, area, strengths, skill, rating and rough distance. Never your phone, email or exact location."
          />
          <Toggle
            checked={acceptsRequests}
            onChange={setAcceptsRequests}
            label="Accept match requests"
            hint="Turn off to stay visible without being asked."
          />

          <Input
            label="Your area"
            placeholder="e.g. Koramangala"
            value={area}
            maxLength={64}
            onChange={(e) => setArea(e.target.value)}
          />

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={useMyLocation} isLoading={locating}>
              <LocateFixed className="w-3.5 h-3.5 mr-1" /> Use my location
            </Button>
            <span className="text-xs text-zinc-400">
              {location
                ? "Location ready to save (rounded to about 1 km)."
                : hasSavedLocation
                ? "Rough location saved."
                : "No location: you'll only be matched by city."}
            </span>
            {(hasSavedLocation || location) && (
              <button
                type="button"
                onClick={() => {
                  setLocation(null);
                  setClearLocation(true);
                }}
                className="text-xs text-red-400 hover:underline"
              >
                Remove
              </button>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-zinc-300">Usually free</span>
            <div className="flex flex-wrap gap-1.5">
              {SLOTS.map((s) => {
                const on = availability.includes(s.value);
                return (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => toggleSlot(s.value)}
                    aria-pressed={on}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      on
                        ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button type="button" size="sm" onClick={save} isLoading={saving}>
              <Radar className="w-3.5 h-3.5 mr-1" /> Save finding settings
            </Button>
            {message && (
              <span className={`text-xs flex items-center gap-1 ${message.ok ? "text-emerald-400" : "text-red-400"}`}>
                {message.ok && <CheckCircle className="w-3.5 h-3.5" />} {message.text}
              </span>
            )}
          </div>
        </div>
      )}
    </Card>
  );
};
