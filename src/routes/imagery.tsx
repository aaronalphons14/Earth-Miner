import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/AppShell";
import { useState } from "react";
import { imageryScenes, leases, type ImageryScene } from "@/data/mock";
import satellite from "@/assets/satellite-mine.jpg";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";
import { Cloud, Download, Layers, Satellite, Calendar } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/imagery")({
  component: ImageryRoute,
});

const sourceConfig = {
  "Sentinel-2": { cls: "border-signal/50 bg-signal/10 text-signal", icon: Satellite },
  "High-resolution": { cls: "border-verify/50 bg-verify/12 text-verify", icon: Layers },
  "DEM / Terrain": { cls: "border-caution/50 bg-caution/12 text-caution", icon: Layers },
};

function cloudColor(pct: number) {
  if (pct <= 10) return "text-verify border-verify/50 bg-verify/10";
  if (pct <= 25) return "text-caution border-caution/50 bg-caution/12";
  return "text-critical border-critical/50 bg-critical/15";
}

function cloudBarColor(pct: number) {
  if (pct <= 10) return "oklch(0.7 0.09 172)";
  if (pct <= 25) return "oklch(0.79 0.13 88)";
  return "oklch(0.62 0.19 27)";
}

function SceneCard({ scene }: { scene: ImageryScene }) {
  const src = sourceConfig[scene.source];
  const Icon = src.icon;

  return (
    <div className="panel overflow-hidden transition-all hover:border-signal/30 hover:shadow-[0_0_0_1px_oklch(0.78_0.15_72_/_20%)]">
      {/* Thumbnail */}
      <div className="relative h-36 overflow-hidden bg-terrain-deep">
        <img
          src={satellite}
          alt={`Satellite scene ${scene.id}`}
          className="h-full w-full object-cover opacity-60"
        />
        <div className="pointer-events-none absolute inset-0 bg-terrain-deep/30" />
        {/* Overlay metadata */}
        <div className="absolute left-3 top-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.1em] backdrop-blur ${src.cls}`}
          >
            <Icon className="h-3 w-3" />
            {scene.source}
          </span>
        </div>
        <div className="absolute bottom-3 right-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[0.6rem] backdrop-blur ${cloudColor(scene.cloud)}`}
          >
            <Cloud className="h-3 w-3" />
            {scene.cloud}% cloud
          </span>
        </div>
      </div>

      {/* Card body */}
      <div className="p-4">
        <p className="label-mono">{scene.id}</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {[
            ["Date", scene.date],
            ["Resolution", scene.resolution],
            ["Bands", scene.bands],
            ["Lease", scene.leaseId ?? "—"],
          ].map(([k, v]) => (
            <div key={k}>
              <p className="label-mono text-[0.6rem]">{k}</p>
              <p className="mt-0.5 font-mono text-[0.7rem] text-foreground">{v}</p>
            </div>
          ))}
        </div>
        <button
          onClick={() =>
            toast.success(`Preparing download for ${scene.id}…`, {
              description: "Export will be ready shortly.",
            })
          }
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-sm border border-border bg-secondary/50 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <Download className="h-3.5 w-3.5" />
          Export scene
        </button>
      </div>
    </div>
  );
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-sm border border-border bg-background/95 px-3 py-2 shadow-lg">
      <p className="label-mono mb-1">{label}</p>
      <p className="font-mono text-xs text-foreground">Cloud: {payload[0]?.value}%</p>
    </div>
  );
}

function ImageryRoute() {
  const [leaseFilter, setLeaseFilter] = useState<string>("all");

  const filteredScenes =
    leaseFilter === "all" ? imageryScenes : imageryScenes.filter((s) => s.leaseId === leaseFilter);

  const chartData = filteredScenes.map((s) => ({
    date: s.date.replace(" 2026", ""),
    cloud: s.cloud,
  }));

  const leaseOptions = Array.from(
    new Set(imageryScenes.map((s) => s.leaseId).filter(Boolean)),
  ) as string[];

  return (
    <AppShell
      title="Imagery Archive"
      subtitle="Sentinel-2, high-resolution, and DEM scenes ingested per satellite pass. Each scene is linked to a lease and annotated with cloud cover."
    >
      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total scenes", value: String(imageryScenes.length), meta: "All passes" },
          {
            label: "Sentinel-2",
            value: String(imageryScenes.filter((s) => s.source === "Sentinel-2").length),
            meta: "L2A surface reflectance",
          },
          {
            label: "High-resolution",
            value: String(imageryScenes.filter((s) => s.source === "High-resolution").length),
            meta: "Pan-sharpened",
          },
          {
            label: "Mean cloud cover",
            value: `${Math.round(imageryScenes.reduce((s, x) => s + x.cloud, 0) / imageryScenes.length)}%`,
            meta: "Across all scenes",
          },
        ].map((k) => (
          <div key={k.label} className="panel px-4 py-3">
            <p className="label-mono">{k.label}</p>
            <p className="mt-1 font-display text-xl font-semibold">{k.value}</p>
            <p className="mt-0.5 font-mono text-[0.65rem] text-muted-foreground">{k.meta}</p>
          </div>
        ))}
      </div>

      {/* Cloud cover trend chart */}
      <div className="panel p-5">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Calendar className="h-4 w-4 text-signal" />
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.12em]">
            Cloud Cover by Scene
          </h2>
        </div>
        <div className="mt-4 h-36">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.3 0.018 62 / 40%)" />
              <XAxis
                dataKey="date"
                tick={{ fontFamily: "IBM Plex Mono", fontSize: 9, fill: "oklch(0.67 0.018 75)" }}
              />
              <YAxis
                tick={{ fontFamily: "IBM Plex Mono", fontSize: 9, fill: "oklch(0.67 0.018 75)" }}
                unit="%"
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="cloud" radius={[2, 2, 0, 0]}>
                {chartData.map((d, i) => (
                  <Cell key={i} fill={cloudBarColor(d.cloud)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Lease filter */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="label-mono">Filter by lease</span>
        {(["all", ...leaseOptions] as string[]).map((id) => (
          <button
            key={id}
            onClick={() => setLeaseFilter(id)}
            className={`rounded-sm border px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.1em] transition-colors ${
              leaseFilter === id
                ? "border-signal/50 bg-signal/10 text-signal"
                : "border-border text-muted-foreground hover:bg-secondary"
            }`}
          >
            {id}
          </button>
        ))}
      </div>

      {/* Scene grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredScenes.map((s) => (
          <SceneCard key={s.id} scene={s} />
        ))}
        {filteredScenes.length === 0 && (
          <div className="col-span-full flex h-40 items-center justify-center rounded-lg border border-dashed border-border">
            <p className="font-mono text-sm text-muted-foreground">
              No scenes match the current filter.
            </p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
