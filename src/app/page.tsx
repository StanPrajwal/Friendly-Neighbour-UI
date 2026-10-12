"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Trophy, MapPin, Radio, ShieldCheck, Users, ArrowRight, Activity, Target } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-emerald-950/40 via-zinc-900/60 to-zinc-950 border border-zinc-800 p-8 sm:p-12">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
          <div className="max-w-2xl space-y-6 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/60 text-emerald-400 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Community Sports Platform
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
              Play <span className="text-emerald-400">Cricket</span> &{" "}
              <span className="text-amber-400">Football</span> with your local community.
            </h1>

            <p className="text-zinc-400 text-base sm:text-lg leading-relaxed">
              Friendly Neighbour connects sports lovers in your neighborhood. Discover upcoming matches,
              join open slots automatically, explore local venues on the map, and experience real-time ball-by-ball scoring.
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3.5 pt-2">
              {user ? (
                <Link href="/profile">
                  <Button size="lg" className="shadow-lg shadow-emerald-950">
                    Manage Profile & Sports <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/register">
                    <Button size="lg" className="shadow-lg shadow-emerald-950">
                      Get Started <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button variant="outline" size="lg">
                      Sign In
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="shrink-0 flex items-center justify-center">
            <div className="relative w-44 h-44 sm:w-56 sm:h-56 rounded-3xl overflow-hidden shadow-2xl group hover:scale-105 transition-transform duration-300">
              <Image
                src="/logo.png"
                alt="Friendly Neighbour Crest"
                fill
                sizes="(max-width: 640px) 176px, 224px"
                className="object-cover"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Supported Sports Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-zinc-100">Featured Sports</h2>
            <p className="text-xs text-zinc-400">Tailored match creation, positions, and scoring rules</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="hover:border-zinc-700 transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                  <Target className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-zinc-100">Cricket</h3>
                  <Badge variant="cricket" className="mt-1">T20 & Box Cricket</Badge>
                </div>
              </div>
            </div>
            <p className="text-zinc-400 text-sm mt-4">
              Overs tracking, runs, wickets, extras, bowler-striker rotators, and live delivery updates.
            </p>
            <div className="flex items-center gap-2 mt-4 text-xs text-zinc-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Batsmen, Bowlers, All-rounders & Wicketkeepers
            </div>
          </Card>

          <Card className="hover:border-zinc-700 transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-zinc-100">Football</h3>
                  <Badge variant="football" className="mt-1">5s, 7s & 11s</Badge>
                </div>
              </div>
            </div>
            <p className="text-zinc-400 text-sm mt-4">
              Goals, assists, cards, fouls, half-time score tracking, and automated team roster matching.
            </p>
            <div className="flex items-center gap-2 mt-4 text-xs text-zinc-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Strikers, Midfielders, Defenders & Goalkeepers
            </div>
          </Card>
        </div>
      </section>

      {/* Core Platform Features */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-zinc-100">Why Friendly Neighbour?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="space-y-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <h4 className="font-semibold text-zinc-200">Captain Match Control</h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Designated team captains create matches, manage rosters, and broadcast official scores.
            </p>
          </Card>

          <Card className="space-y-2">
            <Users className="w-6 h-6 text-indigo-400" />
            <h4 className="font-semibold text-zinc-200">Instant Slot Booking</h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Players automatically join available roster slots with atomic database transaction safety.
            </p>
          </Card>

          <Card className="space-y-2">
            <MapPin className="w-6 h-6 text-rose-400" />
            <h4 className="font-semibold text-zinc-200">Map-Based Venues</h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Discover and select nearby turfs, community grounds, and verified sports arenas.
            </p>
          </Card>

          <Card className="space-y-2">
            <Radio className="w-6 h-6 text-amber-400" />
            <h4 className="font-semibold text-zinc-200">Live Scoreboards</h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              FastAPI WebSocket streams instant scoreboards for both spectators and teammates.
            </p>
          </Card>
        </div>
      </section>
    </div>
  );
}
