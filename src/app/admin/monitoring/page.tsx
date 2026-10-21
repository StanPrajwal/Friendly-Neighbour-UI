"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Lock, RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { MonitoringSnapshot } from "@/types";
import { MonitoringDashboard } from "@/components/admin/MonitoringDashboard";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";

const REFRESH_INTERVAL_MS = 10_000;

export default function AdminMonitoringPage() {
  const { user, isLoading: authLoading } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [snapshot, setSnapshot] = useState<MonitoringSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await api.getMonitoringSnapshot();
      setSnapshot(data);
      setLastUpdated(Date.now());
      setError(null);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setError(e.message || "Failed to load monitoring data");
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    const tick = async () => {
      // Skip polls while the tab is hidden
      if (cancelled || document.hidden) return;
      await load();
    };
    const initial = setTimeout(tick, 0);
    const interval = setInterval(tick, REFRESH_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearTimeout(initial);
      clearInterval(interval);
    };
  }, [isAdmin, load]);

  if (authLoading) {
    return <LoadingSpinner message="Checking access..." />;
  }

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto py-10">
        <EmptyState
          icon={Lock}
          title="Admins only"
          description="System monitoring is only available to platform administrators."
        />
        <p className="text-center mt-4 text-sm">
          <Link href="/" className="text-emerald-400 hover:text-emerald-300">
            Back to home
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">System Monitoring</h1>
          <p className="text-sm text-zinc-400 mt-1">
            API and database health, live scoreboard viewers, rate limiting and server errors. Refreshes every{" "}
            {REFRESH_INTERVAL_MS / 1000}s.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-zinc-500" aria-live="polite">
              Updated {new Date(lastUpdated).toLocaleTimeString()}
            </span>
          )}
          <button
            type="button"
            onClick={load}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3 bg-red-950/60 border border-red-800 text-red-300 text-sm rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {error}
            {snapshot && " Showing the last successful snapshot."}
          </span>
        </div>
      )}

      {snapshot ? (
        <MonitoringDashboard snapshot={snapshot} now={lastUpdated ?? Date.parse(snapshot.generated_at)} />
      ) : (
        !error && <LoadingSpinner message="Loading monitoring data..." />
      )}
    </div>
  );
}
