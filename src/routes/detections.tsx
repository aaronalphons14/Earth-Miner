import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { useState, useMemo } from "react";
import { detections, leases, passHistory, type Detection } from "@/data/mock";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { ShieldAlert, Cpu, Ruler, GitMerge, Info, BarChart2 } from "lucide-react";

export const Route = createFileRoute("/detections")({
  component: DetectionsRoute,
});

function ConfidenceGauge({ value, label }: { value: number; label: string }) {
  const pct = Math.round(value * 100);
  const color =
    pct >= 85 ? "oklch(0.7 0.09 172)" : pct >= 70 ? "oklch(0.79 0.13 88)" : "oklch(0.62 0.19 27)";
  const colorClass = pct >= 85 ? "text-verify" : pct >= 70 ? "text-caution" : "text-critical";
  const r = 38;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={100} height={100} viewBox="0 0 100 100">
        <circle cx={50} cy={50} r={r} fill="none" stroke="oklch(0.27 0.018 62)" strokeWidth={8} />
        <circle
          cx={50}
          cy={50}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={8}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
        <text
          x={50}
          y={50}
          textAnchor="middle"
          dominantBaseline="central"
          fill="currentColor"
          fontSize={18}
          fontWeight={700}
          fontFamily="IBM Plex Mono"
        >
          {pct}%
        </text>
      </svg>
      <p className={`font-mono text-[0.7rem] uppercase tracking-[0.1em] ${colorClass}`}>{label}</p>
    </div>
  );
}

function DetectorCard({
  title,
  icon: Icon,
  data,
  accentClass,
}: {
  title: string;
  icon: React.FC<{ className?: string }>;
  data: Detection["ml"];
  accentClass: string;
}) {
  return (
    <div className="panel flex-1 p-5">
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <Icon className={`h-4 w-4 ${accentClass}`} />
        <h3 className="font-display text-sm font-semibold uppercase tracking-[0.12em]">{title}</h3>
      </div>
      <div className="mt-4 space-y-4">
        <ConfidenceGauge value={data.confidence} label="Confidence" />
        <div className="grid grid-cols-2 gap-3">
          {[
            ["Detected area", `${data.detectedHa.toFixed(1)} ha`],
            ["Outside boundary", `${data.outsideHa.toFixed(1)} ha`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-sm border border-border bg-secondary/40 px-3 py-2">
              <p className="label-mono">{k}</p>
              <p className="mt-1 font-mono text-sm font-bold text-foreground">{v}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ThresholdExplainer({
  threshold,
  setThreshold,
}: {
  threshold: number;
  setThreshold: (v: number) => void;
}) {
  return (
    <div className="panel p-5">
      <div className="flex items-center gap-2">
        <Info className="h-4 w-4 text-signal" />
        <h3 className="font-display text-sm font-semibold uppercase tracking-[0.12em]">
          Precision Threshold
        </h3>
      </div>
      <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
        In an enforcement context, false positives carry real consequences. A higher threshold
        reduces false positives (favours precision) at the cost of recall — some genuine
        encroachments may go unflagged.
      </p>
      <div className="mt-4">
        <div className="flex items-center justify-between font-mono text-[0.7rem] text-muted-foreground">
          <span>Recall-biased (0.50)</span>
          <span className="text-signal font-bold">{threshold.toFixed(2)}</span>
          <span>Precision-biased (0.95)</span>
        </div>
        <input
          type="range"
          min={50}
          max={95}
          value={Math.round(threshold * 100)}
          onChange={(e) => setThreshold(Number(e.target.value) / 100)}
          className="mt-2 w-full accent-[oklch(0.78_0.15_72)]"
        />
      </div>
      <div className="mt-3 flex items-start gap-2 rounded-sm border border-caution/40 bg-caution/10 px-3 py-2.5">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-caution" />
        <p className="text-xs leading-relaxed text-foreground">
          Current threshold: <span className="font-mono font-bold">{threshold.toFixed(2)}</span>.
          Pixels must exceed this score to be flagged as mining activity.
        </p>
      </div>
    </div>
  );
}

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

function DetectionsRoute() {
  const leaseIds = Object.keys(detections);
  const [leaseId, setLeaseId] = useState(leaseIds[0]!);
  const [threshold, setThreshold] = useState(0.75);

  const det = detections[leaseId]!;
  const history = passHistory[leaseId] ?? passHistory["MH-042"]!;
  const lease = leases.find((l) => l.id === leaseId);

  const histChartData = useMemo(
    () =>
      history.map((p) => ({
        date: p.date,
        "Detected area": p.detectedHa,
        "Outside boundary": p.outsideHa,
      })),
    [history],
  );

  return (
    <AppShell
      title="Detection Workbench"
      subtitle="Side-by-side ML classifier and rule-based detector results. Both methods run in parallel — disagreement is surfaced as a confidence penalty."
    >
      {/* Lease selector */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="label-mono">Lease</span>
        <div className="flex flex-wrap gap-2">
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
        </div>
        {lease && (
          <span className="ml-auto font-mono text-xs text-muted-foreground">
            {lease.operator} · {lease.location}
          </span>
        )}
      </div>

      {/* Scene metadata */}
      <div className="panel grid grid-cols-2 gap-px bg-border sm:grid-cols-4">
        {[
          ["Scene ID", det.scene],
          ["Captured", det.capturedAt],
          ["Lease ID", det.leaseId],
          ["Agreement", `${Math.round(det.agreement * 100)}% pixel match`],
        ].map(([k, v]) => (
          <div key={k} className="bg-card/70 px-4 py-3">
            <p className="label-mono">{k}</p>
            <p className="mt-1 font-mono text-xs text-foreground">{v}</p>
          </div>
        ))}
      </div>

      {/* Detector cards + combined */}
      <div className="grid gap-4 lg:grid-cols-[1fr_1fr_auto]">
        <DetectorCard title="ML Detector" icon={Cpu} data={det.ml} accentClass="text-signal" />
        <DetectorCard title="Rule Engine" icon={Ruler} data={det.rule} accentClass="text-verify" />

        {/* Combined */}
        <div className="panel flex w-full flex-col items-center gap-4 p-5 lg:w-56">
          <div className="flex w-full items-center gap-2 border-b border-border pb-3">
            <GitMerge className="h-4 w-4 text-caution" />
            <h3 className="font-display text-sm font-semibold uppercase tracking-[0.12em]">
              Combined
            </h3>
          </div>
          <ConfidenceGauge value={det.combined.confidence} label="Combined conf." />
          <div className="w-full space-y-3">
            {[
              ["Detected", `${det.combined.detectedHa.toFixed(1)} ha`],
              ["Outside", `${det.combined.outsideHa.toFixed(1)} ha`],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between">
                <p className="label-mono">{k}</p>
                <p className="font-mono text-sm font-bold text-foreground">{v}</p>
              </div>
            ))}
            {/* Agreement bar */}
            <div>
              <div className="mb-1 flex justify-between">
                <p className="label-mono">Detector agreement</p>
                <p className="font-mono text-[0.7rem] text-foreground">
                  {Math.round(det.agreement * 100)}%
                </p>
              </div>
              <div className="h-1.5 w-full rounded-full bg-secondary">
                <div
                  className="h-1.5 rounded-full bg-verify"
                  style={{ width: `${det.agreement * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Threshold control + history chart side by side */}
      <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
        <ThresholdExplainer threshold={threshold} setThreshold={setThreshold} />

        <div className="panel p-5">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <BarChart2 className="h-4 w-4 text-signal" />
            <h3 className="font-display text-sm font-semibold uppercase tracking-[0.12em]">
              Pass-by-Pass History
            </h3>
          </div>
          <div className="mt-4 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={histChartData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="gradDetected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.78 0.15 72)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="oklch(0.78 0.15 72)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradOutside" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.62 0.19 27)" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="oklch(0.62 0.19 27)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.3 0.018 62 / 40%)" />
                <XAxis
                  dataKey="date"
                  tick={{ fontFamily: "IBM Plex Mono", fontSize: 10, fill: "oklch(0.67 0.018 75)" }}
                />
                <YAxis
                  tick={{ fontFamily: "IBM Plex Mono", fontSize: 10, fill: "oklch(0.67 0.018 75)" }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="Detected area"
                  stroke="oklch(0.78 0.15 72)"
                  fill="url(#gradDetected)"
                  strokeWidth={1.5}
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="Outside boundary"
                  stroke="oklch(0.62 0.19 27)"
                  fill="url(#gradOutside)"
                  strokeWidth={2}
                  dot={{ fill: "oklch(0.62 0.19 27)", r: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-sm border border-caution/40 bg-caution/10 px-4 py-3">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-caution" />
        <p className="text-xs leading-relaxed text-foreground">
          Detection results are automated inspection leads generated for human review. COBALT does
          not independently establish a legal violation. A field inspector must confirm any finding
          before regulatory action is taken.
        </p>
      </div>
    </AppShell>
  );
}
