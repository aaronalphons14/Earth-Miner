import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { TopBar } from "@/components/sentinel/TopBar";
import { KpiStrip } from "@/components/sentinel/KpiStrip";
import { MapPanel } from "@/components/sentinel/MapPanel";
import { LeadQueue } from "@/components/sentinel/LeadQueue";
import { LeadDetail } from "@/components/sentinel/LeadDetail";
import { PipelinePanel, TrendPanel } from "@/components/sentinel/AnalysisPanels";
import { leads } from "@/components/sentinel/data";

import { AppShell } from "@/components/layout/AppShell";
import { Link } from "@tanstack/react-router";

const title = "MineSentinel — Satellite Intelligence for Mining Compliance";
const description =
  "MineSentinel monitors opencast mining leases with satellite imagery, terrain data and ML detection, generating inspection leads for human verification.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CommandCenter,
});

function CommandCenter() {
  const [selected, setSelected] = useState(leads[0]!.id);
  const lead = leads.find((l) => l.id === selected) ?? leads[0]!;

  return (
    <AppShell
      title="Mining Intelligence Command Center"
      subtitle="Continuous satellite monitoring of opencast leases. MineSentinel identifies potential encroachment beyond approved boundaries and generates inspection leads — it does not declare a legal violation."
      actions={
        <>
          {["Last 90 days", "All districts", "All minerals"].map((f) => (
            <span
              key={f}
              className="rounded-sm border border-border bg-card/70 px-2.5 py-1.5 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-muted-foreground"
            >
              {f}
            </span>
          ))}
        </>
      }
    >
      <KpiStrip />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <MapPanel lead={lead} />
          <div className="grid gap-4 md:grid-cols-2">
            <TrendPanel />
            <PipelinePanel />
          </div>
        </div>

        <div className="space-y-4">
          <LeadQueue selected={selected} onSelect={setSelected} />
          <LeadDetail lead={lead} />
        </div>
      </div>
    </AppShell>
  );
}
