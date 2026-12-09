import { passes, pipeline } from "./data";

export function TrendPanel() {
  const max = Math.max(...passes.map((p) => p.area));
  return (
    <div className="panel px-4 py-4">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">
          Flagged area per pass
        </h2>
        <span className="label-mono">hectares</span>
      </div>
      <div className="mt-5 flex items-end gap-3">
        {[...passes].reverse().map((p, i, arr) => (
          <div key={p.date} className="flex flex-1 flex-col items-center gap-2">
            <span className="font-mono text-[0.65rem] tabular-nums text-muted-foreground">
              {p.area}
            </span>
            <div
              className={`w-full rounded-t-sm ${i === arr.length - 1 ? "bg-signal" : "bg-terrain"}`}
              style={{ height: `${Math.round((p.area / max) * 112) + 8}px` }}
            />
            <span className="font-mono text-[0.6rem] text-muted-foreground">{p.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PipelinePanel() {
  return (
    <div className="panel px-4 py-4">
      <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">
        Analysis pipeline
      </h2>
      <ol className="mt-4 space-y-3">
        {pipeline.map((s) => (
          <li key={s.stage} className="flex items-start gap-3">
            <span
              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                s.state === "complete"
                  ? "bg-verify"
                  : s.state === "running"
                    ? "bg-signal"
                    : "bg-muted-foreground/50"
              }`}
            />
            <div>
              <p className="text-sm text-foreground">{s.stage}</p>
              <p className="font-mono text-[0.7rem] text-muted-foreground">{s.detail}</p>
            </div>
            <span className="ml-auto font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted-foreground">
              {s.state}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
