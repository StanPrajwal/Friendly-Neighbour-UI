"use client";

import React, { useState } from "react";
import { UserCheck } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

/** Shown to guests: add an email and password so they can log back in on any device. */
export const ClaimAccountCard: React.FC = () => {
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.claimGuestAccount({ email, password });
      await refreshUser();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || "Could not save your account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 rounded-xl bg-zinc-900 border border-amber-800/50 space-y-3">
      <div className="flex items-start gap-2">
        <UserCheck className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
        <div>
          <h3 className="text-sm font-bold text-zinc-100">You&apos;re playing as a guest</h3>
          <p className="text-xs text-zinc-400">
            Only this browser knows it&apos;s you. Add an email and password to keep your matches and log in anywhere.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
        <Input
          type="password"
          placeholder="Password (8+ characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          required
        />
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
      <Button type="submit" size="sm" variant="secondary" isLoading={submitting}>
        Save my account
      </Button>
    </form>
  );
};
