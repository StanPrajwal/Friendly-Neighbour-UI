"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, AlertCircle, Shield, User as UserIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader } from "@/components/ui/Card";
import { UserRole } from "@/types";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<UserRole>("PLAYER");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);
    try {
      await register({
        full_name: fullName,
        email,
        password,
        phone: phone || undefined,
        role,
      });
      router.push("/profile");
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || "Failed to create account. Please check your information.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-8">
      <Card>
        <CardHeader
          title="Join Friendly Neighbour"
          description="Create your athlete profile to join local matches or create your own."
        />

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="Virat Kohli"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Phone Number (Optional)"
            type="tel"
            placeholder="+91 98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <Input
            label="Password"
            type="password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {/* Role Choice */}
          <div className="space-y-1.5 pt-1">
            <label className="text-xs font-semibold text-zinc-300">Choose Your Primary Role</label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRole("PLAYER")}
                className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all ${
                  role === "PLAYER"
                    ? "bg-emerald-950/40 border-emerald-500 text-emerald-300"
                    : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold text-xs">
                  <UserIcon className="w-3.5 h-3.5" /> Player
                </div>
                <span className="text-[11px] text-zinc-400 leading-tight">
                  Join open match slots automatically.
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRole("CAPTAIN")}
                className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all ${
                  role === "CAPTAIN"
                    ? "bg-indigo-950/40 border-indigo-500 text-indigo-300"
                    : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                }`}
              >
                <div className="flex items-center gap-1.5 font-semibold text-xs">
                  <Shield className="w-3.5 h-3.5" /> Captain
                </div>
                <span className="text-[11px] text-zinc-400 leading-tight">
                  Create matches & broadcast scores.
                </span>
              </button>
            </div>
          </div>

          <Button type="submit" isLoading={loading} className="w-full mt-2">
            <UserPlus className="w-4 h-4 mr-2" /> Complete Registration
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-zinc-800/80 text-center">
          <p className="text-xs text-zinc-400">
            Already registered?{" "}
            <Link href="/login" className="text-emerald-400 hover:underline font-semibold">
              Sign In
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}
