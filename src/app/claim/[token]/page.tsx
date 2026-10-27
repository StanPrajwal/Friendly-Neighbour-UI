"use client";

import React, { use, useState } from "react";
import { useRouter } from "next/navigation";
import { UserCheck } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

/** A player opens the link their captain sent and turns the profile into their own account. */
export default function ClaimProfilePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.claimProfile({ token, email, password });
      await refreshUser();
      router.push("/profile");
    } catch (err: unknown) {
      setError((err as { message?: string }).message || "Could not claim this profile.");
      setSaving(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-8">
      <Card className="space-y-4">
        <div className="flex items-start gap-3">
          <UserCheck className="w-6 h-6 text-emerald-400 shrink-0" />
          <div>
            <h1 className="text-lg font-bold text-zinc-100">Claim your player profile</h1>
            <p className="text-sm text-zinc-400">
              Your captain added you to a tournament. Set an email and password to keep your matches, stats and ratings, and
              log in on any device.
            </p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          <Button type="submit" isLoading={saving} className="w-full">
            Claim my profile
          </Button>
        </form>
      </Card>
    </div>
  );
}
