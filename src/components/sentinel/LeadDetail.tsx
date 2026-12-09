import type { Lead } from "./data";
import { ClipboardCheck, FileText, MapPin, ShieldAlert } from "lucide-react";

export function LeadDetail({ lead }: { lead: Lead }) {
  return (
    <div className="panel flex flex-col">
      <div className="border-b border-border px-4 py-3">
        <p className="label-mono">Lead dossier</p>
        <h2 className="mt-1 font-display text-base font-semibold">
          {lead.id} · {lead.lease}
        </h2>
        <p className="mt-1 flex items-center gap-1.5 font-mono text-[0.7rem] text-muted-foreground">
          <MapPin className="h-3 w-3" /> {lead.district}
        </p>
      </div>

      <div className="space-y-4 px-4 py-4">
        <div className="grid grid-cols-2 gap-3">
          {[
            ["Detected", lead.detected],
            ["Model confidence", `${(lead.confidence * 100).toFixed(0)}%`],
            ["Footprint", `${lead.areaHa} ha outside boundary`],
            ["Terrain change", lead.elevationChange],
          ].map(([k, v]) => (
            <div key={k} className="rounded-sm border border-border bg-secondary/40 px-3 py-2">
              <p className="label-mono">{k}</p>
              <p className="mt-1 font-mono text-xs text-foreground">{v}</p>
            </div>
          ))}
        </div>

        <div>
          <p className="label-mono">Analyst notes</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{lead.note}</p>
        </div>

        <div className="flex items-start gap-2.5 rounded-sm border border-caution/40 bg-caution/10 px-3 py-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-caution" />
          <p className="text-xs leading-relaxed text-foreground">
            MineSentinel does not declare a legal violation. This is a{" "}
            <span className="font-mono">potential encroachment</span> lead generated for field
            verification by an authorised inspector.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button className="flex items-center gap-2 rounded-sm bg-primary px-3 py-2 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-primary-foreground transition-opacity hover:opacity-90">
            <ClipboardCheck className="h-3.5 w-3.5" /> Task field inspection
          </button>
          <button className="flex items-center gap-2 rounded-sm border border-border px-3 py-2 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-foreground transition-colors hover:bg-secondary">
            <FileText className="h-3.5 w-3.5" /> Export evidence pack
          </button>
        </div>
      </div>
    </div>
  );
}
