import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { useState } from "react";
import { inspections, type Inspection, type InspectionStatus } from "@/data/mock";
import {
  MapPin,
  ClipboardCheck,
  FileText,
  X,
  Clock,
  User,
  ShieldAlert,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/inspections")({
  component: InspectionsRoute,
});

type Column = {
  status: InspectionStatus[];
  label: string;
  dotCls: string;
  headCls: string;
};

const columns: Column[] = [
  {
    status: ["pending-review"],
    label: "Pending Review",
    dotCls: "bg-muted-foreground",
    headCls: "text-muted-foreground border-border",
  },
  {
    status: ["inspection-recommended"],
    label: "Recommended",
    dotCls: "bg-caution",
    headCls: "text-caution border-caution/30",
  },
  {
    status: ["scheduled", "field-verification"],
    label: "Active / Field",
    dotCls: "bg-signal",
    headCls: "text-signal border-signal/30",
  },
  {
    status: ["verified", "rejected"],
    label: "Closed",
    dotCls: "bg-verify",
    headCls: "text-verify border-verify/30",
  },
];

const priorityCls = {
  high: "text-critical border-critical/50 bg-critical/15",
  medium: "text-caution border-caution/50 bg-caution/12",
  low: "text-muted-foreground border-border bg-secondary",
};

const statusLabel: Record<InspectionStatus, string> = {
  "pending-review": "Pending review",
  "inspection-recommended": "Inspection recommended",
  scheduled: "Scheduled",
  "field-verification": "Field verification",
  verified: "Verified",
  rejected: "Rejected",
};

const statusIcon: Record<InspectionStatus, React.FC<{ className?: string }>> = {
  "pending-review": Clock,
  "inspection-recommended": ShieldAlert,
  scheduled: Calendar,
  "field-verification": MapPin,
  verified: CheckCircle2,
  rejected: XCircle,
};

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color = pct >= 85 ? "bg-signal" : pct >= 70 ? "bg-caution" : "bg-muted-foreground";
  return (
    <div className="mt-2">
      <div className="mb-1 flex justify-between font-mono text-[0.6rem] text-muted-foreground">
        <span>Model confidence</span>
        <span className="text-foreground">{pct}%</span>
      </div>
      <div className="h-0.5 w-full rounded-full bg-secondary">
        <div className={`h-0.5 rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function KanbanCard({ insp, onClick }: { insp: Inspection; onClick: () => void }) {
  const StatusIcon = statusIcon[insp.status];
  return (
    <button
      onClick={onClick}
      className="w-full rounded-sm border border-border bg-card/80 p-3 text-left transition-all hover:border-signal/40 hover:bg-card"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-[0.7rem] text-signal">{insp.id}</span>
        <span
          className={`shrink-0 rounded-sm border px-1.5 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.1em] ${priorityCls[insp.priority]}`}
        >
          {insp.priority}
        </span>
      </div>
      <p className="mt-1.5 text-sm font-medium text-foreground leading-snug">{insp.operator}</p>
      <p className="mt-0.5 flex items-center gap-1 font-mono text-[0.65rem] text-muted-foreground">
        <MapPin className="h-3 w-3" /> {insp.location}
      </p>
      <div className="mt-2 flex items-center gap-3 font-mono text-[0.65rem] text-muted-foreground">
        <span className="text-foreground font-bold">{insp.outsideHa.toFixed(1)} ha</span>
        <span>{(insp.volumeM3 / 1000).toFixed(0)}k m³</span>
        {insp.analyst ? (
          <span className="ml-auto flex items-center gap-1">
            <User className="h-3 w-3" />
            {insp.analyst}
          </span>
        ) : (
          <span className="ml-auto text-muted-foreground/60">Unassigned</span>
        )}
      </div>
      <ConfidenceBar value={insp.confidence} />
      <div className="mt-2 flex items-center gap-1 font-mono text-[0.6rem] text-muted-foreground">
        <StatusIcon className="h-3 w-3" />
        {statusLabel[insp.status]}
        <ChevronRight className="ml-auto h-3 w-3" />
      </div>
    </button>
  );
}

function Drawer({ insp, onClose }: { insp: Inspection; onClose: () => void }) {
  const StatusIcon = statusIcon[insp.status];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-background/60 backdrop-blur-sm" onClick={onClose} />
      <div className="flex h-full w-full max-w-[480px] flex-col overflow-y-auto border-l border-border bg-background shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border px-5 py-4">
          <div>
            <p className="label-mono">Lead dossier</p>
            <h2 className="mt-1 font-display text-lg font-semibold">{insp.id}</h2>
            <p className="mt-0.5 font-mono text-xs text-muted-foreground">{insp.leaseId}</p>
          </div>
          <button
            onClick={onClose}
            className="mt-0.5 rounded-sm border border-border p-1.5 text-muted-foreground hover:bg-secondary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 p-5">
          {/* Status + priority */}
          <div className="flex flex-wrap gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] ${priorityCls[insp.priority]}`}
            >
              {insp.priority} priority
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-secondary/40 px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-muted-foreground">
              <StatusIcon className="h-3 w-3" />
              {statusLabel[insp.status]}
            </span>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 gap-3">
            {[
              ["Operator", insp.operator],
              ["Location", insp.location],
              ["Detected at", insp.detectedAt],
              ["Analyst", insp.analyst ?? "Unassigned"],
              ["Outside boundary", `${insp.outsideHa.toFixed(1)} ha`],
              ["Est. volume", `${(insp.volumeM3 / 1000).toFixed(0)}k m³`],
              ["Max depth", `${insp.maxDepthM.toFixed(1)} m`],
              ["Confidence", `${Math.round(insp.confidence * 100)}%`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-sm border border-border bg-secondary/40 px-3 py-2">
                <p className="label-mono">{k}</p>
                <p className="mt-1 font-mono text-xs text-foreground">{v}</p>
              </div>
            ))}
          </div>

          {/* Satellite */}
          <div>
            <p className="label-mono">Satellite scene</p>
            <p className="mt-1 font-mono text-xs text-foreground">{insp.satellite}</p>
          </div>

          {/* Notes */}
          <div>
            <p className="label-mono">Analyst notes</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{insp.note}</p>
          </div>

          {/* Disclaimer */}
          <div className="flex items-start gap-2.5 rounded-sm border border-caution/40 bg-caution/10 px-3 py-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-caution" />
            <p className="text-xs leading-relaxed text-foreground">
              This is an automated inspection lead. COBALT does not independently establish a legal
              violation.
            </p>
          </div>

          {/* Audit log */}
          <div>
            <p className="label-mono mb-3">Audit log</p>
            <ol className="space-y-3">
              {insp.audit.map((a, i) => (
                <li key={i} className="flex gap-3">
                  <div className="flex flex-col items-center gap-1.5 pt-1">
                    <span className="h-2 w-2 rounded-full bg-signal" />
                    {i < insp.audit.length - 1 && <div className="w-px flex-1 bg-border" />}
                  </div>
                  <div className="min-w-0 pb-1">
                    <p className="text-sm text-foreground">{a.action}</p>
                    <p className="mt-0.5 font-mono text-[0.65rem] text-muted-foreground">
                      {a.time} · {a.actor}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <button
              onClick={() => {
                toast.success(`Inspector tasked for ${insp.id}`, {
                  description: `Notification sent to ${insp.analyst ?? "regional office"}.`,
                });
                onClose();
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-sm bg-primary px-3 py-2 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-primary-foreground hover:bg-primary/90"
            >
              <ClipboardCheck className="h-3.5 w-3.5" /> Task inspector
            </button>
            <button
              onClick={() => {
                toast.success(`Evidence pack for ${insp.id} is being prepared.`);
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-sm border border-border px-3 py-2 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-foreground hover:bg-secondary"
            >
              <FileText className="h-3.5 w-3.5" /> Export evidence pack
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function InspectionsRoute() {
  const [selected, setSelected] = useState<Inspection | null>(null);

  const counts = {
    total: inspections.length,
    high: inspections.filter((i) => i.priority === "high").length,
    unassigned: inspections.filter((i) => !i.analyst).length,
    verified: inspections.filter((i) => i.status === "verified").length,
  };

  return (
    <AppShell
      title="Inspection Lead Tracker"
      subtitle="Machine-generated leads at each workflow stage. Click any card to open the full dossier, audit log, and action controls."
    >
      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total leads", value: String(counts.total), meta: "All statuses" },
          { label: "High priority", value: String(counts.high), meta: "Immediate review" },
          { label: "Unassigned", value: String(counts.unassigned), meta: "Awaiting analyst" },
          { label: "Verified", value: String(counts.verified), meta: "Field-confirmed" },
        ].map((k) => (
          <div key={k.label} className="panel px-4 py-3">
            <p className="label-mono">{k.label}</p>
            <p className="mt-1 font-display text-xl font-semibold">{k.value}</p>
            <p className="mt-0.5 font-mono text-[0.65rem] text-muted-foreground">{k.meta}</p>
          </div>
        ))}
      </div>

      {/* Kanban */}
      <div className="grid min-h-[480px] gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columns.map((col) => {
          const items = inspections.filter((i) => col.status.includes(i.status));
          return (
            <div key={col.label} className="flex flex-col gap-3">
              <div
                className={`flex items-center justify-between rounded-sm border px-3 py-2 ${col.headCls}`}
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${col.dotCls}`} />
                  <h2 className="font-mono text-[0.7rem] uppercase tracking-[0.12em] font-semibold">
                    {col.label}
                  </h2>
                </div>
                <span className="font-mono text-[0.65rem] text-muted-foreground">
                  {items.length}
                </span>
              </div>
              <div className="flex flex-col gap-2.5">
                {items.map((insp) => (
                  <KanbanCard key={insp.id} insp={insp} onClick={() => setSelected(insp)} />
                ))}
                {items.length === 0 && (
                  <div className="flex h-20 items-center justify-center rounded-sm border border-dashed border-border">
                    <p className="font-mono text-[0.65rem] text-muted-foreground">No leads</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {selected && <Drawer insp={selected} onClose={() => setSelected(null)} />}
    </AppShell>
  );
}
