import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { useState } from "react";
import { leases, type Lease, type LeaseStatus, type Priority } from "@/data/mock";
import {
  ChevronDown,
  ChevronRight,
  MapPin,
  Satellite,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Mountain,
  Radar,
} from "lucide-react";

export const Route = createFileRoute("/leases/")({
  component: LeasesListRoute,
});

const statusConfig: Record<
  LeaseStatus,
  { label: string; icon: React.FC<{ className?: string }>; cls: string }
> = {
  flagged: {
    label: "Flagged",
    icon: AlertTriangle,
    cls: "border-critical/50 bg-critical/15 text-critical",
  },
  monitored: {
    label: "Monitored",
    icon: Clock,
    cls: "border-caution/50 bg-caution/12 text-caution",
  },
  active: { label: "Active", icon: CheckCircle2, cls: "border-verify/50 bg-verify/12 text-verify" },
  suspended: {
    label: "Suspended",
    icon: XCircle,
    cls: "border-border bg-secondary text-muted-foreground",
  },
};

const priorityConfig: Record<Priority, { label: string; cls: string }> = {
  high: { label: "High", cls: "text-critical" },
  medium: { label: "Medium", cls: "text-caution" },
  low: { label: "Low", cls: "text-muted-foreground" },
};

const detectionConfig = {
  encroachment: { label: "Encroachment", cls: "text-critical" },
  "within-boundary": { label: "Within boundary", cls: "text-verify" },
  inconclusive: { label: "Inconclusive", cls: "text-caution" },
};

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color = pct >= 85 ? "bg-signal" : pct >= 70 ? "bg-caution" : "bg-muted-foreground";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1 w-20 rounded-full bg-secondary">
        <div className={`h-1 rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="font-mono text-[0.7rem] tabular-nums text-foreground">{pct}%</span>
    </div>
  );
}

function LeaseRow({ lease }: { lease: Lease }) {
  const [expanded, setExpanded] = useState(false);
  const S = statusConfig[lease.status];
  const Icon = S.icon;

  return (
    <>
      <tr
        className={`border-b border-border transition-colors hover:bg-secondary/40 cursor-pointer ${expanded ? "bg-secondary/30" : ""}`}
        onClick={() => setExpanded((e) => !e)}
      >
        <td className="px-4 py-3">
          <div className="flex items-center gap-2">
            {expanded ? (
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            )}
            <span className="font-mono text-xs text-signal">{lease.id}</span>
          </div>
        </td>
        <td className="px-4 py-3">
          <p className="text-sm font-medium text-foreground">{lease.operator}</p>
          <p className="mt-0.5 flex items-center gap-1 font-mono text-[0.7rem] text-muted-foreground">
            <MapPin className="h-3 w-3" /> {lease.location}
          </p>
        </td>
        <td className="px-4 py-3 font-mono text-xs text-foreground">{lease.mineral}</td>
        <td className="px-4 py-3 font-mono text-xs tabular-nums text-foreground">
          {lease.approvedAreaHa.toFixed(1)} ha
        </td>
        <td className="px-4 py-3 font-mono text-xs tabular-nums text-foreground">
          {lease.detectedAreaHa.toFixed(1)} ha
        </td>
        <td className="px-4 py-3">
          <span
            className={`font-mono text-xs font-bold tabular-nums ${lease.outsideAreaHa > 0 ? "text-critical" : "text-verify"}`}
          >
            {lease.outsideAreaHa > 0 ? `+${lease.outsideAreaHa.toFixed(1)} ha` : "—"}
          </span>
        </td>
        <td className="px-4 py-3">
          <ConfidenceBar value={lease.confidence} />
        </td>
        <td className="px-4 py-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.1em] ${S.cls}`}
          >
            <Icon className="h-3 w-3" />
            {S.label}
          </span>
        </td>
        <td className="px-4 py-3">
          <span
            className={`font-mono text-[0.7rem] font-semibold ${priorityConfig[lease.priority].cls}`}
          >
            {priorityConfig[lease.priority].label}
          </span>
        </td>
        <td className="px-4 py-3">
          <span className={`font-mono text-[0.7rem] ${detectionConfig[lease.detection].cls}`}>
            {detectionConfig[lease.detection].label}
          </span>
        </td>
        <td className="px-4 py-3 font-mono text-[0.7rem] text-muted-foreground">
          {lease.lastScan}
        </td>
      </tr>

      {expanded && (
        <tr className="border-b border-border bg-secondary/20">
          <td colSpan={11} className="px-6 py-4">
            <div className="grid gap-4 md:grid-cols-[1fr_auto]">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  [
                    "Centroid",
                    `${lease.centroid.lat.toFixed(4)}°N, ${lease.centroid.lon.toFixed(4)}°E`,
                  ],
                  ["Est. volume", `${(lease.volumeM3 / 1000).toFixed(0)}k m³`],
                  ["Max depth", `${lease.maxDepthM.toFixed(1)} m`],
                  ["Mean depth", `${lease.meanDepthM.toFixed(1)} m`],
                  ["Satellite", lease.satellite],
                  ["District", lease.district],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-sm border border-border bg-card/60 px-3 py-2">
                    <p className="label-mono">{k}</p>
                    <p className="mt-0.5 font-mono text-xs text-foreground">{v}</p>
                  </div>
                ))}
              </div>
              <div className="flex items-start gap-2">
                <Link
                  to="/leases/$leaseId"
                  params={{ leaseId: lease.id }}
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-2 rounded-sm bg-primary px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-primary-foreground hover:bg-primary/90"
                >
                  <Satellite className="h-3.5 w-3.5" /> View detail
                </Link>
                <Link
                  to="/terrain"
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-2 rounded-sm border border-border px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-foreground hover:bg-accent"
                >
                  <Mountain className="h-3.5 w-3.5" /> Terrain
                </Link>
                <Link
                  to="/detections"
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-2 rounded-sm border border-border px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-foreground hover:bg-accent"
                >
                  <Radar className="h-3.5 w-3.5" /> Detections
                </Link>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function LeasesListRoute() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [priority, setPriority] = useState<string>("all");

  const filtered = leases.filter((l) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      l.id.toLowerCase().includes(q) ||
      l.operator.toLowerCase().includes(q) ||
      l.location.toLowerCase().includes(q) ||
      l.mineral.toLowerCase().includes(q);
    const matchStatus = status === "all" || l.status === status;
    const matchPriority = priority === "all" || l.priority === priority;
    return matchSearch && matchStatus && matchPriority;
  });

  const flaggedCount = leases.filter((l) => l.status === "flagged").length;
  const totalOutside = leases.reduce((s, l) => s + l.outsideAreaHa, 0);
  const totalVolume = leases.reduce((s, l) => s + l.volumeM3, 0);

  return (
    <AppShell
      title="Lease Registry"
      subtitle="Satellite-monitored opencast mining leases. Expand any row to view terrain and detection links."
    >
      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total leases", value: String(leases.length), meta: "All states" },
          { label: "Flagged", value: String(flaggedCount), meta: "Encroachment detected" },
          {
            label: "Outside boundary",
            value: `${totalOutside.toFixed(1)} ha`,
            meta: "Across all leases",
          },
          {
            label: "Est. extraction",
            value: `${(totalVolume / 1_000_000).toFixed(2)}M m³`,
            meta: "Volume from DEM delta",
          },
        ].map((k) => (
          <div key={k.label} className="panel px-4 py-3">
            <p className="label-mono">{k.label}</p>
            <p className="mt-1 font-display text-xl font-semibold">{k.value}</p>
            <p className="mt-0.5 font-mono text-[0.65rem] text-muted-foreground">{k.meta}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, operator, location…"
            className="w-full rounded-sm border border-border bg-card/60 py-2 pl-9 pr-3 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-signal/50 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="label-mono">Status</span>
          {(["all", "flagged", "monitored", "active", "suspended"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`rounded-sm border px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] transition-colors ${
                status === s
                  ? "border-signal/50 bg-signal/10 text-signal"
                  : "border-border text-muted-foreground hover:bg-secondary"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="label-mono">Priority</span>
          {(["all", "high", "medium", "low"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPriority(p)}
              className={`rounded-sm border px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] transition-colors ${
                priority === p
                  ? "border-signal/50 bg-signal/10 text-signal"
                  : "border-border text-muted-foreground hover:bg-secondary"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/40">
                {[
                  "ID",
                  "Operator / Location",
                  "Mineral",
                  "Approved",
                  "Detected",
                  "Outside",
                  "Confidence",
                  "Status",
                  "Priority",
                  "Detection",
                  "Last scan",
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
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={11}
                    className="px-4 py-12 text-center font-mono text-sm text-muted-foreground"
                  >
                    No leases match the current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((l) => <LeaseRow key={l.id} lease={l} />)
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-border px-4 py-2.5">
          <p className="font-mono text-[0.65rem] text-muted-foreground">
            Showing {filtered.length} of {leases.length} leases
          </p>
        </div>
      </div>
    </AppShell>
  );
}
