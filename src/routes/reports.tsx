import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { useState, useRef } from "react";
import { leases } from "@/data/mock";
import { api } from "@/services/api";
import {
  FileText,
  Download,
  CheckSquare,
  Square,
  Loader2,
  ShieldCheck,
  Info,
  Sliders,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/reports")({
  component: ReportsRoute,
});

const SECTIONS = [
  {
    id: "detection",
    label: "Detection summary",
    detail: "ML + rule-based confidence, outside area",
  },
  { id: "terrain", label: "Terrain profile", detail: "Max depth, mean depth, DEM source" },
  { id: "history", label: "Pass history", detail: "Per-pass encroachment time-series" },
  { id: "inspection", label: "Inspection audit log", detail: "Full audit trail for all leads" },
  { id: "imagery", label: "Evidence imagery", detail: "Scene thumbnails and metadata" },
];

type GeneratedReport = {
  reportId: string;
  generatedAt: string;
  leaseId: string;
  operator: string;
  sections: string[];
  threshold: number;
};

const MOCK_HISTORY: GeneratedReport[] = [
  {
    reportId: "MSR-8821",
    generatedAt: "31 Aug 2026 · 09:14 IST",
    leaseId: "MH-042",
    operator: "Kamthi Minerals Pvt Ltd",
    sections: ["detection", "terrain", "history"],
    threshold: 0.8,
  },
  {
    reportId: "MSR-8815",
    generatedAt: "30 Aug 2026 · 16:42 IST",
    leaseId: "JH-330",
    operator: "Dhanbad Collieries Pvt Ltd",
    sections: ["detection", "inspection"],
    threshold: 0.75,
  },
  {
    reportId: "MSR-8809",
    generatedAt: "29 Aug 2026 · 11:03 IST",
    leaseId: "TG-113",
    operator: "Godavari Sand Reaches Corp",
    sections: ["detection", "terrain", "imagery"],
    threshold: 0.85,
  },
  {
    reportId: "MSR-8802",
    generatedAt: "28 Aug 2026 · 08:22 IST",
    leaseId: "OD-018",
    operator: "Barbil Iron Resources Ltd",
    sections: ["detection", "history", "inspection", "imagery"],
    threshold: 0.75,
  },
  {
    reportId: "MSR-8791",
    generatedAt: "26 Aug 2026 · 14:55 IST",
    leaseId: "CG-208",
    operator: "Raigarh Bauxite Associates",
    sections: ["detection", "terrain"],
    threshold: 0.8,
  },
  {
    reportId: "MSR-8785",
    generatedAt: "25 Aug 2026 · 07:30 IST",
    leaseId: "RJ-091",
    operator: "Aravalli Stone Works",
    sections: ["detection"],
    threshold: 0.7,
  },
];

function ReportsRoute() {
  const [leaseId, setLeaseId] = useState(leases[0]!.id);
  const [sections, setSections] = useState<Set<string>>(new Set(["detection", "terrain"]));
  const [threshold, setThreshold] = useState(0.75);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<GeneratedReport[]>(MOCK_HISTORY);

  const toggleSection = (id: string) => {
    setSections((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleGenerate = async () => {
    if (sections.size === 0) {
      toast.error("Select at least one section to include.");
      return;
    }
    setGenerating(true);
    try {
      const result = await api.generateReport({ leaseId, sections: Array.from(sections) });
      const lease = leases.find((l) => l.id === leaseId)!;
      const newReport: GeneratedReport = {
        reportId: result.reportId,
        generatedAt:
          new Date().toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
            dateStyle: "medium",
            timeStyle: "short",
          }) + " IST",
        leaseId,
        operator: lease.operator,
        sections: Array.from(sections),
        threshold,
      };
      setGenerated((prev) => [newReport, ...prev]);
      toast.success(`Report ${result.reportId} generated`, {
        description: `${sections.size} section${sections.size > 1 ? "s" : ""} · Lease ${leaseId}`,
      });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <AppShell
      title="Reports"
      subtitle="Generate timestamped inspection evidence packs for any lease. Each report is logged and can be referenced in an audit trail."
    >
      <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
        {/* Configurator */}
        <div className="space-y-4">
          <div className="panel p-5">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em]">
              Report Configurator
            </h2>

            {/* Lease selector */}
            <div className="mt-4">
              <p className="label-mono mb-2">Lease</p>
              <select
                value={leaseId}
                onChange={(e) => setLeaseId(e.target.value)}
                className="w-full rounded-sm border border-border bg-card/60 px-3 py-2 font-mono text-xs text-foreground focus:border-signal/50 focus:outline-none"
              >
                {leases.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.id} · {l.operator}
                  </option>
                ))}
              </select>
            </div>

            {/* Section checkboxes */}
            <div className="mt-4">
              <p className="label-mono mb-2">Sections to include</p>
              <div className="space-y-2">
                {SECTIONS.map((s) => {
                  const checked = sections.has(s.id);
                  return (
                    <button
                      key={s.id}
                      onClick={() => toggleSection(s.id)}
                      className={`flex w-full items-start gap-3 rounded-sm border px-3 py-2.5 text-left transition-colors ${
                        checked
                          ? "border-signal/40 bg-signal/8"
                          : "border-border hover:bg-secondary/50"
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-signal" />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      )}
                      <div>
                        <p
                          className={`text-sm ${checked ? "text-foreground" : "text-muted-foreground"}`}
                        >
                          {s.label}
                        </p>
                        <p className="mt-0.5 font-mono text-[0.65rem] text-muted-foreground">
                          {s.detail}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Threshold slider */}
            <div className="mt-4">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-signal" />
                <p className="label-mono">Precision threshold</p>
                <span className="ml-auto font-mono text-xs font-bold text-signal">
                  {threshold.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={95}
                value={Math.round(threshold * 100)}
                onChange={(e) => setThreshold(Number(e.target.value) / 100)}
                className="mt-2 w-full accent-[oklch(0.78_0.15_72)]"
              />
              <div className="mt-1 flex justify-between font-mono text-[0.6rem] text-muted-foreground">
                <span>More detections (higher recall)</span>
                <span>Fewer false positives</span>
              </div>
              <p className="mt-2 text-[0.7rem] text-muted-foreground leading-relaxed">
                In enforcement, a false positive can misdirect an inspector. Higher thresholds
                favour precision — only high-confidence pixels are counted.
              </p>
            </div>

            {/* Generate button */}
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-sm bg-primary py-2.5 font-mono text-[0.75rem] uppercase tracking-[0.1em] text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Generating…
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4" /> Generate report
                </>
              )}
            </button>
          </div>

          {/* Methodology callout */}
          <div className="panel p-4">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-signal" />
              <h3 className="font-mono text-[0.7rem] uppercase tracking-[0.1em] font-semibold">
                COBALT methodology
              </h3>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              {[
                "Dual-detector: ML RandomForest + rule-based engine run in parallel",
                "Spatial autocorrelation-aware train/test split to prevent leakage",
                "Focal-mean DEM reconstruction estimates pre-mining surface",
                "Configurable precision threshold per deployment context",
                "Every satellite pass logged — reports cite timestamped records",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-verify" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Generated reports log */}
        <div className="panel overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em]">
              Generated Reports
            </h2>
            <p className="mt-1 font-mono text-[0.7rem] text-muted-foreground">
              {generated.length} report{generated.length !== 1 ? "s" : ""} logged
            </p>
          </div>
          <div className="divide-y divide-border">
            {generated.map((r) => (
              <div
                key={r.reportId}
                className="flex items-start gap-4 px-5 py-4 hover:bg-secondary/20"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-border bg-secondary/40">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-signal">{r.reportId}</span>
                    <span className="font-mono text-[0.65rem] text-muted-foreground">
                      {r.leaseId}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-foreground">{r.operator}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {r.sections.map((s) => (
                      <span
                        key={s}
                        className="rounded-sm border border-border bg-secondary/40 px-1.5 py-0.5 font-mono text-[0.6rem] text-muted-foreground"
                      >
                        {s}
                      </span>
                    ))}
                    <span className="rounded-sm border border-signal/30 bg-signal/8 px-1.5 py-0.5 font-mono text-[0.6rem] text-signal">
                      thr {r.threshold.toFixed(2)}
                    </span>
                  </div>
                  <p className="mt-1.5 font-mono text-[0.65rem] text-muted-foreground">
                    {r.generatedAt}
                  </p>
                </div>
                <button
                  onClick={() =>
                    toast.success(`Preparing PDF for ${r.reportId}…`, {
                      description: "Download will begin shortly.",
                    })
                  }
                  className="flex shrink-0 items-center gap-1.5 rounded-sm border border-border px-2.5 py-1.5 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <Download className="h-3.5 w-3.5" />
                  PDF
                </button>
              </div>
            ))}
          </div>
          <div className="border-t border-border px-5 py-3">
            <p className="flex items-center gap-2 font-mono text-[0.65rem] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-verify" />
              Reports are inspection leads and do not independently establish a legal violation.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
