import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { leases, detections, terrainProfiles, passHistory, inspections } from "@/data/mock";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  MapPin,
  Mountain,
  Radar,
  ClipboardList,
  History,
  Satellite,
  ArrowLeft,
  TrendingUp,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export const Route = createFileRoute("/leases/$leaseId")({
  component: LeaseDetailRoute,
});

const statusIcon = {
  flagged: AlertTriangle,
  monitored: Clock,
  active: CheckCircle2,
  suspended: XCircle,
};

const statusCls = {
  flagged: "border-critical/50 bg-critical/15 text-critical",
  monitored: "border-caution/50 bg-caution/12 text-caution",
  active: "border-verify/50 bg-verify/12 text-verify",
  suspended: "border-border bg-secondary text-muted-foreground",
};

const detectionCls = {
  encroachment: "text-critical",
  "within-boundary": "text-verify",
  inconclusive: "text-caution",
};

const detectionLabel = {
  encroachment: "Encroachment detected",
  "within-boundary": "Within boundary",
  inconclusive: "Inconclusive",
};

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-sm border border-border bg-background/95 px-3 py-2 shadow-lg">
      <p className="label-mono mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} className="font-mono text-xs">
          <span style={{ color: p.color }}>{p.name}: </span>
          <span className="text-foreground">{p.value?.toFixed(1)} ha</span>
        </p>
      ))}
    </div>
  );
}

function LeaseDetailRoute() {
  const { leaseId } = useParams({ from: "/leases/$leaseId" });
  const lease = leases.find((l) => l.id === leaseId);

  if (!lease) {
    return (
      <AppShell title="Lease not found">
        <div className="flex h-64 flex-col items-center justify-center gap-4">
          <p className="text-muted-foreground">No lease with ID "{leaseId}".</p>
          <Link
            to="/leases"
            className="flex items-center gap-2 rounded-sm border border-border px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-muted-foreground hover:bg-secondary"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to leases
          </Link>
        </div>
      </AppShell>
    );
  }

  const det = detections[leaseId];
  const terrain = terrainProfiles[leaseId];
  const passes = passHistory[leaseId] ?? passHistory["MH-042"]!;
  const leadList = inspections.filter((i) => i.leaseId === leaseId);

  const StatusIcon = statusIcon[lease.status];
  const chartData = passes.map((p) => ({
    date: p.date,
    "Outside boundary": p.outsideHa,
    "Detected area": p.detectedHa,
  }));

  return (
    <AppShell
      title={lease.operator}
      subtitle={`${lease.id} · ${lease.location} · ${lease.mineral}`}
      actions={
        <Link
          to="/leases"
          className="flex items-center gap-2 rounded-sm border border-border px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-muted-foreground hover:bg-secondary"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All leases
        </Link>
      }
    >
      {/* Status + priority header */}
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[0.7rem] uppercase tracking-[0.1em] ${statusCls[lease.status]}`}
        >
          <StatusIcon className="h-3.5 w-3.5" />
          {lease.status}
        </span>
        <span
          className={`font-mono text-[0.7rem] font-semibold uppercase tracking-[0.1em] ${
            lease.priority === "high"
              ? "text-critical"
              : lease.priority === "medium"
                ? "text-caution"
                : "text-muted-foreground"
          }`}
        >
          {lease.priority} priority
        </span>
        <span className={`ml-2 font-mono text-sm font-bold ${detectionCls[lease.detection]}`}>
          {detectionLabel[lease.detection]}
        </span>
      </div>

      {/* Primary metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: "Approved area",
            value: `${lease.approvedAreaHa.toFixed(1)} ha`,
            sub: "Sanctioned boundary",
            cls: "",
          },
          {
            label: "Detected area",
            value: `${lease.detectedAreaHa.toFixed(1)} ha`,
            sub: `Conf. ${Math.round(lease.confidence * 100)}%`,
            cls: "",
          },
          {
            label: "Outside boundary",
            value: lease.outsideAreaHa > 0 ? `+${lease.outsideAreaHa.toFixed(1)} ha` : "0 ha",
            sub: "Potential encroachment",
            cls: lease.outsideAreaHa > 0 ? "text-critical" : "text-verify",
          },
          {
            label: "Est. volume",
            value: `${(lease.volumeM3 / 1000).toFixed(0)}k m³`,
            sub: "DEM delta",
            cls: "",
          },
        ].map((k) => (
          <div key={k.label} className="panel px-4 py-4">
            <p className="label-mono">{k.label}</p>
            <p className={`mt-1 font-display text-2xl font-semibold ${k.cls || "text-foreground"}`}>
              {k.value}
            </p>
            <p className="mt-0.5 font-mono text-[0.65rem] text-muted-foreground">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {/* Encroachment trend chart */}
          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-signal" />
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em]">
                Encroachment trend
              </h2>
            </div>
            <div className="mt-4 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="ldDet" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="oklch(0.78 0.15 72)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="oklch(0.78 0.15 72)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="ldOut" x1="0" y1="0" x2="0" y2="1">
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
                  <Area
                    type="monotone"
                    dataKey="Detected area"
                    stroke="oklch(0.78 0.15 72)"
                    fill="url(#ldDet)"
                    strokeWidth={1.5}
                    dot={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="Outside boundary"
                    stroke="oklch(0.62 0.19 27)"
                    fill="url(#ldOut)"
                    strokeWidth={2}
                    dot={{ fill: "oklch(0.62 0.19 27)", r: 3 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Terrain stats */}
          {terrain && (
            <div className="panel p-5">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <Mountain className="h-4 w-4 text-signal" />
                  <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em]">
                    Terrain Profile
                  </h2>
                </div>
                <Link to="/terrain" className="font-mono text-[0.7rem] text-signal hover:underline">
                  View 3D →
                </Link>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  ["Max depth", `${terrain.maxDepthM.toFixed(1)} m`],
                  ["Mean depth", `${terrain.meanDepthM.toFixed(1)} m`],
                  ["Affected area", `${terrain.affectedHa.toFixed(1)} ha`],
                  ["Pit floor elev.", `${terrain.pitBottomElevationM.toFixed(0)} m`],
                  ["Surface elev.", `${terrain.surfaceElevationM.toFixed(0)} m`],
                  ["DEM source", terrain.demSource],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="rounded-sm border border-border bg-secondary/40 px-3 py-2"
                  >
                    <p className="label-mono">{k}</p>
                    <p className="mt-1 font-mono text-xs text-foreground">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Detection summary */}
          {det && (
            <div className="panel p-5">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <Radar className="h-4 w-4 text-signal" />
                  <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em]">
                    Latest Detection
                  </h2>
                </div>
                <Link
                  to="/detections"
                  className="font-mono text-[0.7rem] text-signal hover:underline"
                >
                  Workbench →
                </Link>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {[
                  { title: "ML Detector", conf: det.ml.confidence, outside: det.ml.outsideHa },
                  { title: "Rule Engine", conf: det.rule.confidence, outside: det.rule.outsideHa },
                  {
                    title: "Combined",
                    conf: det.combined.confidence,
                    outside: det.combined.outsideHa,
                  },
                ].map((d) => (
                  <div
                    key={d.title}
                    className="rounded-sm border border-border bg-secondary/40 px-3 py-2.5"
                  >
                    <p className="label-mono">{d.title}</p>
                    <p className="mt-1 font-mono text-sm font-bold text-foreground">
                      {Math.round(d.conf * 100)}%
                    </p>
                    <p className="font-mono text-[0.65rem] text-muted-foreground">
                      {d.outside.toFixed(1)} ha outside
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-3 font-mono text-[0.65rem] text-muted-foreground">
                Scene: {det.scene} · {det.capturedAt}
              </p>
            </div>
          )}
        </div>

        {/* Right: info + leads */}
        <div className="space-y-4">
          {/* Lease metadata */}
          <div className="panel p-5">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Satellite className="h-4 w-4 text-signal" />
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em]">
                Lease details
              </h2>
            </div>
            <div className="mt-4 space-y-3">
              {[
                ["ID", lease.id],
                ["Mineral", lease.mineral],
                ["District", lease.district],
                ["Satellite", lease.satellite],
                ["Last scan", lease.lastScan],
                [
                  "Centroid",
                  `${lease.centroid.lat.toFixed(4)}°N, ${lease.centroid.lon.toFixed(4)}°E`,
                ],
              ].map(([k, v]) => (
                <div key={k} className="flex items-start justify-between gap-4">
                  <p className="label-mono shrink-0">{k}</p>
                  <p className="text-right font-mono text-xs text-foreground">{v}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Related inspection leads */}
          <div className="panel overflow-hidden">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <ClipboardList className="h-4 w-4 text-signal" />
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em]">
                Inspection leads
              </h2>
              <span className="ml-auto font-mono text-[0.65rem] text-muted-foreground">
                {leadList.length}
              </span>
            </div>
            {leadList.length === 0 ? (
              <div className="flex h-20 items-center justify-center">
                <p className="font-mono text-sm text-muted-foreground">No leads for this lease.</p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {leadList.map((l) => (
                  <li key={l.id} className="flex items-start gap-3 px-4 py-3">
                    <div className="flex flex-col items-center gap-1 pt-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          l.priority === "high"
                            ? "bg-critical"
                            : l.priority === "medium"
                              ? "bg-caution"
                              : "bg-muted-foreground"
                        }`}
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-mono text-[0.7rem] text-signal">{l.id}</p>
                      <p className="mt-0.5 text-sm text-foreground">
                        {l.outsideHa.toFixed(1)} ha outside
                      </p>
                      <p className="font-mono text-[0.65rem] text-muted-foreground">
                        {l.detectedAt}
                      </p>
                    </div>
                    <Link
                      to="/inspections"
                      className="shrink-0 font-mono text-[0.65rem] text-signal hover:underline"
                    >
                      View →
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Quick links */}
          <div className="panel p-4">
            <p className="label-mono mb-3">Quick links</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { to: "/terrain", icon: Mountain, label: "Terrain 3D" },
                { to: "/detections", icon: Radar, label: "Detections" },
                { to: "/history", icon: History, label: "History" },
                { to: "/reports", icon: ClipboardList, label: "Reports" },
              ].map(({ to, icon: Icon, label }) => (
                <Link
                  key={to}
                  to={to as any}
                  className="flex items-center gap-2 rounded-sm border border-border bg-secondary/40 px-3 py-2 font-mono text-[0.7rem] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
