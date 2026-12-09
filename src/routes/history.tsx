import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { useState, useMemo } from "react";
import { passHistory, monitoringActivity, leases, type MonitoringEvent } from "@/data/mock";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { Satellite, Radar, ClipboardList, Cpu, Clock, Shield } from "lucide-react";

export const Route = createFileRoute("/history")({
  component: HistoryRoute,
});

const kindConfig: Record<
  MonitoringEvent["kind"],
  { label: string; icon: React.FC<{ className?: string }>; cls: string; dotCls: string }
> = {
  scan: { label: "Scan", icon: Satellite, cls: "text-signal", dotCls: "bg-signal" },
  detection: { label: "Detection", icon: Radar, cls: "text-critical", dotCls: "bg-critical" },
  inspection: { label: "Inspection", icon: ClipboardList, cls: "text-verify", dotCls: "bg-verify" },
  system: {
    label: "System",
    icon: Cpu,
    cls: "text-muted-foreground",
    dotCls: "bg-muted-foreground",
  },
};

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-sm border border-border bg-background/95 px-3 py-2 shadow-lg">
      <p className="label-mono mb-2">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} className="font-mono text-xs">
          <span style={{ color: p.color }}>{p.name}: </span>
          <span className="text-foreground">
            {typeof p.value === "number" ? p.value.toFixed(1) : p.value}
            {p.name.toLowerCase().includes("vol") ? " m³" : " ha"}
          </span>
        </p>
      ))}
      {payload[0]?.payload?.confidence !== undefined && (
        <p className="mt-1 font-mono text-[0.65rem] text-muted-foreground">
          conf {Math.round(payload[0].payload.confidence * 100)}% · cloud {payload[0].payload.cloud}
          %
        </p>
      )}
    </div>
  );
}

function HistoryRoute() {
  const leaseIds = Object.keys(passHistory);
  const [leaseId, setLeaseId] = useState(leaseIds[0]!);

  const passes = passHistory[leaseId]!;
  const lease = leases.find((l) => l.id === leaseId);

  const chartData = useMemo(
    () =>
      passes.map((p) => ({
        date: p.date,
        "Detected area": p.detectedHa,
        "Outside boundary": p.outsideHa,
        confidence: p.confidence,
        cloud: p.cloud,
      })),
    [passes],
  );

  return (
    <AppShell
      title="Monitoring History"
      subtitle="Pass-by-pass encroachment trend per lease plus the full system activity log. Every satellite pass is recorded — MineSentinel builds an auditable paper trail over time."
    >
      {/* Lease selector */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="label-mono">Lease history</span>
        {leaseIds.map((id) => (
          <button
            key={id}
            onClick={() => setLeaseId(id)}
            className={`rounded-sm border px-3 py-1.5 font-mono text-xs uppercase tracking-[0.1em] transition-colors ${
              leaseId === id
                ? "border-signal/60 bg-signal/10 text-signal"
                : "border-border text-muted-foreground hover:bg-secondary"
            }`}
          >
            {id}
          </button>
        ))}
        {lease && (
          <span className="ml-auto font-mono text-xs text-muted-foreground">
            {lease.operator} · {lease.location}
          </span>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {/* Area trend chart */}
          <div className="panel p-5">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em]">
              Encroachment over time
            </h2>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="gradDetH" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="oklch(0.78 0.15 72)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="oklch(0.78 0.15 72)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradOutH" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="oklch(0.62 0.19 27)" stopOpacity={0.5} />
                      <stop offset="95%" stopColor="oklch(0.62 0.19 27)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.3 0.018 62 / 40%)" />
                  <XAxis
                    dataKey="date"
                    tick={{
                      fontFamily: "IBM Plex Mono",
                      fontSize: 10,
                      fill: "oklch(0.67 0.018 75)",
                    }}
                  />
                  <YAxis
                    tick={{
                      fontFamily: "IBM Plex Mono",
                      fontSize: 10,
                      fill: "oklch(0.67 0.018 75)",
                    }}
                    unit=" ha"
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    wrapperStyle={{
                      fontFamily: "IBM Plex Mono",
                      fontSize: "0.7rem",
                      color: "oklch(0.67 0.018 75)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="Detected area"
                    stroke="oklch(0.78 0.15 72)"
                    fill="url(#gradDetH)"
                    strokeWidth={1.5}
                    dot={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="Outside boundary"
                    stroke="oklch(0.62 0.19 27)"
                    fill="url(#gradOutH)"
                    strokeWidth={2}
                    dot={{ fill: "oklch(0.62 0.19 27)", r: 3 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Pass-by-pass table */}
          <div className="panel overflow-hidden">
            <div className="border-b border-border px-4 py-3">
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em]">
                Pass records — {leaseId}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/40">
                    {[
                      "Date",
                      "Detected",
                      "Outside",
                      "Volume m³",
                      "Max depth",
                      "Confidence",
                      "Cloud",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-2.5 text-left font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted-foreground"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...passes].reverse().map((p, i) => {
                    const isLatest = i === 0;
                    return (
                      <tr
                        key={p.iso}
                        className={`border-b border-border transition-colors ${isLatest ? "bg-signal/5" : "hover:bg-secondary/30"}`}
                      >
                        <td className="px-4 py-3 font-mono text-xs">
                          <span className="text-foreground">{p.date}</span>
                          {isLatest && (
                            <span className="ml-2 rounded-sm border border-signal/40 bg-signal/10 px-1.5 py-0.5 font-mono text-[0.6rem] uppercase text-signal">
                              latest
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums text-foreground">
                          {p.detectedHa.toFixed(1)} ha
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums">
                          <span
                            className={p.outsideHa > 0 ? "text-critical font-bold" : "text-verify"}
                          >
                            {p.outsideHa.toFixed(1)} ha
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums text-foreground">
                          {(p.volumeM3 / 1000).toFixed(0)}k
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums text-foreground">
                          {p.maxDepthM.toFixed(1)} m
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-1 w-14 rounded-full bg-secondary">
                              <div
                                className={`h-1 rounded-full ${p.confidence >= 0.85 ? "bg-signal" : p.confidence >= 0.7 ? "bg-caution" : "bg-muted-foreground"}`}
                                style={{ width: `${p.confidence * 100}%` }}
                              />
                            </div>
                            <span className="font-mono text-[0.7rem] tabular-nums text-foreground">
                              {Math.round(p.confidence * 100)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums text-muted-foreground">
                          {p.cloud}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Paper trail callout */}
          <div className="flex items-start gap-3 rounded-sm border border-signal/30 bg-signal/5 px-4 py-3">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-signal" />
            <div>
              <p className="font-mono text-xs font-semibold text-signal uppercase tracking-[0.1em]">
                Audit trail
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Each satellite pass is logged with a timestamp, confidence score, and metric
                snapshot. This creates a verifiable monitoring record across time — not a
                single-snapshot inspection.
              </p>
            </div>
          </div>
        </div>

        {/* Activity feed */}
        <div className="panel flex flex-col">
          <div className="border-b border-border px-4 py-3">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em]">
              System Activity Feed
            </h2>
            <p className="mt-1 font-mono text-[0.7rem] text-muted-foreground">
              All leases · chronological
            </p>
          </div>
          <ul className="divide-y divide-border">
            {monitoringActivity.map((ev, i) => {
              const K = kindConfig[ev.kind];
              const Icon = K.icon;
              return (
                <li key={i} className="flex gap-3 px-4 py-3.5">
                  <div className="flex flex-col items-center gap-1.5 pt-0.5">
                    <span className={`relative flex h-2 w-2 rounded-full ${K.dotCls}`}>
                      {ev.kind === "detection" && (
                        <span className="pulse-ring absolute inset-0 rounded-full bg-critical" />
                      )}
                    </span>
                    {i < monitoringActivity.length - 1 && <div className="w-px flex-1 bg-border" />}
                  </div>
                  <div className="min-w-0 flex-1 pb-1">
                    <div className="flex items-center gap-2">
                      <Icon className={`h-3.5 w-3.5 shrink-0 ${K.cls}`} />
                      <p className="text-sm text-foreground">{ev.title}</p>
                    </div>
                    <p className="mt-0.5 font-mono text-[0.7rem] text-muted-foreground leading-relaxed">
                      {ev.detail}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="label-mono text-[0.6rem]">{ev.time}</span>
                      {ev.leaseId !== "—" && (
                        <span className="rounded-sm border border-border px-1.5 py-0.5 font-mono text-[0.6rem] text-muted-foreground">
                          {ev.leaseId}
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </AppShell>
  );
}
