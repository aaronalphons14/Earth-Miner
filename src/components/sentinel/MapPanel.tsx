import defaultSatellite from "@/assets/satellite-mine.jpg";
import sat2481 from "@/assets/satellites/MSL-2481.jpg";
import sat2477 from "@/assets/satellites/MSL-2477.jpg";
import sat2470 from "@/assets/satellites/MSL-2470.jpg";
import sat2462 from "@/assets/satellites/MSL-2462.jpg";
import sat2455 from "@/assets/satellites/MSL-2455.jpg";
import type { Lead } from "./data";
import { Link } from "@tanstack/react-router";
import { Layers, Maximize2, Ruler, Mountain, Radar, History, ClipboardList, Scan, Loader2 } from "lucide-react";
import { api } from "@/services/api";
import { useState } from "react";
import { toast } from "sonner";

const layers = ["Lease boundary", "Detected footprint", "DEM hillshade", "Cadastral"];

export function MapPanel({ lead }: { lead: Lead }) {
  const [scanning, setScanning] = useState(false);

  const imageMap: Record<string, string> = {
    "MSL-2481": sat2481,
    "MSL-2477": sat2477,
    "MSL-2470": sat2470,
    "MSL-2462": sat2462,
    "MSL-2455": sat2455,
  };
  
  const satelliteImage = imageMap[lead.id] || defaultSatellite;

  const handleScan = async () => {
    setScanning(true);
    toast.info(`Triggering satellite scan for ${lead.leaseId}...`);
    try {
      const result = await api.scanLease(lead.leaseId);
      toast.success(`Scan complete! Confidence: ${(result.inference.combined.confidence * 100).toFixed(1)}%`);
    } catch (e) {
      toast.error("Scan failed");
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="panel scan-sweep relative flex flex-col overflow-hidden">
      <div className="flex flex-wrap items-center gap-4 border-b border-border px-4 py-3">
        <div>
          <p className="label-mono">Scene · {lead.id}</p>
          <h2 className="mt-1 font-display text-lg font-semibold">{lead.lease}</h2>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {layers.map((l, i) => (
            <span
              key={l}
              className={
                i < 2
                  ? "flex items-center gap-1.5 rounded-sm border border-signal/40 bg-signal/10 px-2 py-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-signal"
                  : "flex items-center gap-1.5 rounded-sm border border-border px-2 py-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-muted-foreground"
              }
            >
              <Layers className="h-3 w-3" />
              {l}
            </span>
          ))}
        </div>
      </div>

      <div className="relative flex-1">
        <img
          src={satelliteImage}
          alt={`Satellite scene of ${lead.lease} opencast workings`}
          width={1536}
          height={1024}
          className="h-full min-h-[380px] w-full object-cover opacity-85"
        />
        <div className="pointer-events-none absolute inset-0 bg-terrain-deep/35" />

        {/* Boundary + detected footprint overlay */}
        <svg
          viewBox="0 0 100 66"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <polygon
            points="22,10 74,8 82,42 46,58 18,44"
            fill="none"
            stroke="currentColor"
            className="text-verify"
            strokeWidth="0.45"
            strokeDasharray="2 1.2"
          />
          <polygon
            points="74,8 92,14 90,38 82,42"
            fill="currentColor"
            className="text-critical/25"
            stroke="currentColor"
            strokeWidth="0.5"
          />
          <line
            x1="82"
            y1="42"
            x2="74"
            y2="8"
            stroke="currentColor"
            className="text-critical"
            strokeWidth="0.5"
          />
        </svg>

        <div className="absolute left-4 top-4 flex items-center gap-2 rounded-sm border border-critical/50 bg-background/80 px-2.5 py-1.5 backdrop-blur">
          <span className="relative flex h-2 w-2">
            <span className="pulse-ring absolute inset-0 rounded-full bg-critical" />
            <span className="relative h-2 w-2 rounded-full bg-critical" />
          </span>
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-foreground">
            Potential encroachment · {lead.areaHa} ha
          </span>
        </div>

        <div className="absolute bottom-4 left-4 space-y-1.5 rounded-sm border border-border bg-background/80 px-3 py-2 backdrop-blur">
          <p className="label-mono">Legend</p>
          <p className="flex items-center gap-2 font-mono text-[0.7rem] text-muted-foreground">
            <span className="h-0 w-4 border-t border-dashed border-verify" /> Sanctioned lease
            boundary
          </p>
          <p className="flex items-center gap-2 font-mono text-[0.7rem] text-muted-foreground">
            <span className="h-2.5 w-4 border border-critical bg-critical/25" /> Detected activity
            outside boundary
          </p>
        </div>

        <div className="absolute bottom-4 right-4 flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-sm border border-border bg-background/80 px-2 py-1 font-mono text-[0.65rem] text-muted-foreground backdrop-blur">
            <Ruler className="h-3 w-3" /> 500 m
          </span>
          <span className="flex items-center gap-1.5 rounded-sm border border-border bg-background/80 px-2 py-1 font-mono text-[0.65rem] text-muted-foreground backdrop-blur">
            <Maximize2 className="h-3 w-3" /> 10 m/px
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-border bg-background px-4 py-3">
        <Link
          to="/terrain"
          className="flex items-center gap-2 rounded-sm bg-primary px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Mountain className="h-3.5 w-3.5" /> View Terrain
        </Link>
        <Link
          to="/detections"
          className="flex items-center gap-2 rounded-sm border border-border bg-background px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <Radar className="h-3.5 w-3.5" /> Detection
        </Link>
        <Link
          to="/history"
          className="flex items-center gap-2 rounded-sm border border-border bg-background px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <History className="h-3.5 w-3.5" /> History
        </Link>
        <Link
          to="/inspections"
          className="flex items-center gap-2 rounded-sm border border-border bg-background px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <ClipboardList className="h-3.5 w-3.5" /> Create Inspection
        </Link>
        <button
          onClick={handleScan}
          disabled={scanning}
          className="ml-auto flex items-center gap-2 rounded-sm bg-signal/10 border border-signal/40 px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-signal transition-colors hover:bg-signal/20 disabled:opacity-50"
        >
          {scanning ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Scan className="h-3.5 w-3.5" />}
          {scanning ? "Scanning..." : "Run Live Scan"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-px border-t border-border bg-border md:grid-cols-4">
        {[
          ["Lease ID", lead.leaseId],
          ["Mineral", lead.mineral],
          ["Terrain delta", lead.elevationChange],
          ["Detection method", lead.method],
        ].map(([k, v]) => (
          <div key={k} className="bg-card/70 px-4 py-3">
            <p className="label-mono">{k}</p>
            <p className="mt-1 font-mono text-xs text-foreground">{v}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
