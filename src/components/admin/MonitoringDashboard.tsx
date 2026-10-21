import React from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Database,
  Gauge,
  Radio,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { MonitoringSnapshot } from "@/types";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export function formatUptime(seconds: number): string {
  const s = Math.floor(seconds);
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${s % 60}s`;
  return `${s}s`;
}

export function formatRelative(iso: string, now: number): string {
  const diff = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const STATUS_CLASS_STYLES: Record<string, string> = {
  "2xx": "bg-emerald-500",
  "3xx": "bg-sky-500",
  "4xx": "bg-amber-500",
  "5xx": "bg-rose-500",
};

function StatTile({
  icon: Icon,
  label,
  value,
  detail,
  tone = "neutral",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  detail?: string;
  tone?: "good" | "bad" | "neutral";
}) {
  const toneClass =
    tone === "good" ? "text-emerald-400" : tone === "bad" ? "text-rose-400" : "text-zinc-100";
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
        <Icon className="w-3.5 h-3.5" aria-hidden="true" /> {label}
      </div>
      <p className={`mt-2 text-2xl font-black tabular-nums ${toneClass}`}>{value}</p>
      {detail && <p className="mt-0.5 text-xs text-zinc-400">{detail}</p>}
    </Card>
  );
}

export function MonitoringDashboard({ snapshot, now }: { snapshot: MonitoringSnapshot; now: number }) {
  const { database, requests, websockets, rate_limits, recent_errors } = snapshot;
  const errorRate =
    requests.total > 0 ? ((requests.by_status_class["5xx"] ?? 0) / requests.total) * 100 : 0;

  return (
    <div className="space-y-5">
      {/* Headline tiles */}
      <section aria-label="Summary" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatTile
          icon={snapshot.status === "ok" ? CheckCircle2 : XCircle}
          label="API"
          value={snapshot.status === "ok" ? "Healthy" : "Degraded"}
          detail={`Up ${formatUptime(snapshot.uptime_seconds)} · ${snapshot.environment}`}
          tone={snapshot.status === "ok" ? "good" : "bad"}
        />
        <StatTile
          icon={Database}
          label="Database"
          value={database.ok ? `${database.latency_ms ?? 0} ms` : "Unreachable"}
          detail={database.ok ? `${database.dialect} · SELECT 1` : `${database.dialect} · ${database.error ?? "error"}`}
          tone={database.ok ? "good" : "bad"}
        />
        <StatTile
          icon={Gauge}
          label="Requests"
          value={requests.total.toLocaleString()}
          detail={`avg ${requests.avg_latency_ms} ms · ${errorRate.toFixed(1)}% 5xx`}
          tone={errorRate > 1 ? "bad" : "neutral"}
        />
        <StatTile
          icon={Radio}
          label="Live viewers"
          value={websockets.total_connections.toLocaleString()}
          detail={`${websockets.matches.length} match${websockets.matches.length === 1 ? "" : "es"} streaming`}
        />
      </section>

      {/* Response mix */}
      <Card>
        <CardHeader title="Responses by status" description="Every API request since this worker started." />
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {["2xx", "3xx", "4xx", "5xx"].map((cls) => {
            const count = requests.by_status_class[cls] ?? 0;
            const pct = requests.total > 0 ? (count / requests.total) * 100 : 0;
            return (
              <div key={cls} className="rounded-xl bg-zinc-950/60 border border-zinc-800 p-3">
                <dt className="text-xs font-semibold text-zinc-400">{cls}</dt>
                <dd className="mt-1 text-lg font-bold tabular-nums text-zinc-100">{count.toLocaleString()}</dd>
                <div className="mt-2 h-1.5 rounded-full bg-zinc-800 overflow-hidden" aria-hidden="true">
                  <div className={`h-full ${STATUS_CLASS_STYLES[cls]}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </dl>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Live WebSocket viewers */}
        <Card>
          <CardHeader title="Live score viewers" description="Open WebSocket connections per match." />
          {websockets.matches.length === 0 ? (
            <p className="text-sm text-zinc-400">No one is watching a live scoreboard right now.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wider text-zinc-400">
                    <th scope="col" className="pb-2 font-semibold">Match</th>
                    <th scope="col" className="pb-2 font-semibold">Sport</th>
                    <th scope="col" className="pb-2 font-semibold text-right">Viewers</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {websockets.matches.map((m) => (
                    <tr key={`${m.sport}-${m.match_id}`}>
                      <td className="py-2 pr-3">
                        <Link href={`/matches/${m.match_id}`} className="font-medium text-zinc-100 hover:text-emerald-400">
                          {m.title ?? "Unknown match"}
                        </Link>
                        {m.status && <span className="ml-2 text-xs text-zinc-500">{m.status}</span>}
                      </td>
                      <td className="py-2 pr-3">
                        <Badge variant={m.sport}>{m.sport}</Badge>
                      </td>
                      <td className="py-2 text-right font-bold tabular-nums text-zinc-100">{m.connections}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Rate limits */}
        <Card>
          <CardHeader title="Rate limits" description="Requests blocked with 429 since this worker started." />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-zinc-400">
                  <th scope="col" className="pb-2 font-semibold">Limiter</th>
                  <th scope="col" className="pb-2 font-semibold text-right">Limit</th>
                  <th scope="col" className="pb-2 font-semibold text-right">Blocked</th>
                  <th scope="col" className="pb-2 font-semibold text-right">Last hit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {rate_limits.map((r) => (
                  <tr key={r.name}>
                    <td className="py-2 pr-3">
                      <span className="font-medium text-zinc-100">{r.name}</span>
                      <span className="block text-xs text-zinc-500">
                        {r.tracked_clients} client{r.tracked_clients === 1 ? "" : "s"} in window
                      </span>
                    </td>
                    <td className="py-2 text-right tabular-nums text-zinc-300">{r.requests_per_minute}/min</td>
                    <td className={`py-2 text-right font-bold tabular-nums ${r.hits > 0 ? "text-amber-400" : "text-zinc-300"}`}>
                      {r.hits}
                    </td>
                    <td className="py-2 text-right text-xs text-zinc-400">
                      {r.last_hit_at ? formatRelative(r.last_hit_at, now) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Recent errors */}
      <Card>
        <CardHeader
          title="Recent server errors"
          description="The last 50 responses with a 5xx status, newest first."
        />
        {recent_errors.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <ShieldAlert className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            No server errors since this worker started.
          </div>
        ) : (
          <ul className="space-y-2">
            {recent_errors.map((e, i) => (
              <li key={`${e.occurred_at}-${i}`} className="rounded-xl bg-zinc-950/60 border border-zinc-800 p-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-rose-400">
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" /> {e.status_code}
                  </span>
                  <span className="font-mono text-zinc-200 break-all">
                    {e.method} {e.path}
                  </span>
                  <span className="font-semibold text-zinc-300">{e.error_type}</span>
                  <time dateTime={e.occurred_at} className="ml-auto text-zinc-500">
                    {formatRelative(e.occurred_at, now)}
                  </time>
                </div>
                {e.message && (
                  <p className="mt-1.5 font-mono text-xs text-zinc-400 break-all">{e.message}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <p className="flex items-center gap-1.5 text-xs text-zinc-500">
        <Activity className="w-3.5 h-3.5" aria-hidden="true" />
        Metrics are kept in memory by the API worker that answered: they reset on restart and each worker counts
        separately.
      </p>
    </div>
  );
}
