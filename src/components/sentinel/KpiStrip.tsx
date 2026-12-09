import { kpis } from "./data";

export function KpiStrip() {
  return (
    <section className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-4">
      {kpis.map((k) => (
        <div key={k.label} className="bg-card/85 px-5 py-4">
          <p className="label-mono">{k.label}</p>
          <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-foreground">
            {k.value}
          </p>
          <p className="mt-1 font-mono text-[0.7rem] text-muted-foreground">{k.meta}</p>
        </div>
      ))}
    </section>
  );
}
