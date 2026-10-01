"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LogIn, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader } from "@/components/ui/Card";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("Please fill in both email and password.");
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      router.push("/profile");
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || "Failed to sign in. Please verify your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (type: "player" | "captain") => {
    if (type === "captain") {
      setEmail("captain@example.com");
      setPassword("CaptainPass123!");
    } else {
      setEmail("player@example.com");
      setPassword("PlayerPass123!");
    }
    setError(null);
  };

  return (
    <div className="max-w-md mx-auto py-8">
      <div className="flex justify-center mb-6">
        <Link href="/" className="inline-flex items-center gap-3 group">
          <div className="relative w-12 h-12 rounded-2xl overflow-hidden shadow-lg shadow-emerald-950 border border-emerald-500/30 group-hover:scale-105 transition-transform">
            <Image
              src="/icon-192.png"
              alt="Friendly Neighbour Logo"
              fill
              sizes="48px"
              className="object-cover"
              priority
            />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-bold text-lg text-zinc-100 group-hover:text-emerald-400 transition-colors">
              Friendly Neighbour
            </span>
            <span className="text-[10px] text-emerald-400 font-medium tracking-wide uppercase">Community Sports</span>
          </div>
        </Link>
      </div>

      <Card>
        <CardHeader
          title="Welcome Back"
          description="Log in to access your matches, stats, and community roster."
        />

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            showPasswordToggle
          />

          <Button type="submit" isLoading={loading} className="w-full mt-2">
            <LogIn className="w-4 h-4 mr-2" /> Sign In
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-zinc-800/80 text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <span className="text-xs text-zinc-500">Quick Test Fill:</span>
            <button
              type="button"
              onClick={() => handleDemoFill("player")}
              className="text-xs text-zinc-400 hover:text-emerald-400 underline underline-offset-2"
            >
              Player
            </button>
            <span className="text-zinc-600">•</span>
            <button
              type="button"
              onClick={() => handleDemoFill("captain")}
              className="text-xs text-zinc-400 hover:text-indigo-400 underline underline-offset-2"
            >
              Captain
            </button>
          </div>

          <p className="text-xs text-zinc-400">
            Don&apos;t have an account yet?{" "}
            <Link href="/register" className="text-emerald-400 hover:underline font-semibold">
              Create an account
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}
