import { leads, type Lead, type Severity } from "./data";

const severityStyles: Record<Severity, string> = {
  critical: "border-critical/50 bg-critical/15 text-critical",
  caution: "border-caution/50 bg-caution/12 text-caution",
  watch: "border-border bg-secondary text-muted-foreground",
};

const statusLabel: Record<Lead["status"], string> = {
  new: "Awaiting triage",
  review: "Analyst review",
  field: "Field tasked",
  cleared: "Verified · cleared",
};

export function LeadQueue({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="panel flex flex-col">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">
            Inspection lead queue
          </h2>
          <p className="mt-1 font-mono text-[0.7rem] text-muted-foreground">
            Machine-generated leads · human verification required
          </p>
        </div>
        <span className="rounded-sm border border-border px-2 py-1 font-mono text-[0.65rem] tracking-[0.1em] text-muted-foreground">
          {leads.length} ACTIVE
        </span>
      </div>

      <ul className="divide-y divide-border">
        {leads.map((lead) => {
          const active = lead.id === selected;
          return (
            <li key={lead.id}>
              <button
                onClick={() => onSelect(lead.id)}
                className={`w-full px-4 py-3 text-left transition-colors ${
                  active ? "bg-accent/70" : "hover:bg-secondary/60"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`h-6 w-0.5 rounded-full ${
                      lead.severity === "critical"
                        ? "bg-critical"
                        : lead.severity === "caution"
                          ? "bg-caution"
                          : "bg-muted-foreground"
                    }`}
                  />
                  <span className="font-mono text-xs text-signal">{lead.id}</span>
                  <span
                    className={`ml-auto rounded-sm border px-1.5 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.1em] ${severityStyles[lead.severity]}`}
                  >
                    {lead.severity}
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-foreground">{lead.lease}</p>
                <p className="font-mono text-[0.7rem] text-muted-foreground">{lead.district}</p>
                <div className="mt-2 flex items-center gap-3 font-mono text-[0.7rem] text-muted-foreground">
                  <span className="tabular-nums text-foreground">{lead.areaHa} ha</span>
                  <span>conf {(lead.confidence * 100).toFixed(0)}%</span>
                  <span className="ml-auto">{statusLabel[lead.status]}</span>
                </div>
                <div className="mt-2 h-0.5 w-full rounded-full bg-secondary">
                  <div
                    className="h-0.5 rounded-full bg-signal"
                    style={{ width: `${lead.confidence * 100}%` }}
                  />
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
