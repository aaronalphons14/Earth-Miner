import mark from "@/assets/minesentinel-mark.png";
import { Link } from "@tanstack/react-router";
import { Radio, Satellite, Search } from "lucide-react";
import { GlobalSearch } from "@/components/layout/GlobalSearch";
import { useState } from "react";

export function TopBar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1720px] items-center gap-6 px-5 py-3">
        <Link to="/" className="flex items-center gap-3">
          <img src={mark} alt="MineSentinel emblem" width={512} height={512} className="h-9 w-9" />
          <div className="leading-tight">
            <p className="font-display text-base font-bold tracking-[0.22em] text-foreground">
              MINESENTINEL
            </p>
            <p className="label-mono mt-0.5">Satellite Intelligence for Mining Compliance</p>
          </div>
        </Link>

        <button
          onClick={() => setOpen(true)}
          className="ml-4 hidden min-w-[240px] items-center gap-2 rounded-sm border border-border bg-card/60 px-3 py-2 text-left font-mono text-[0.7rem] text-muted-foreground transition-colors hover:border-signal/50 lg:flex"
        >
          <Search className="h-3.5 w-3.5" />
          Search leases, leads, operators…
          <span className="ml-auto rounded-sm border border-border px-1 text-[0.6rem]">⌘K</span>
        </button>

        <div className="ml-auto flex items-center gap-5">
          <div className="hidden items-center gap-2 md:flex">
            <span className="relative flex h-2 w-2">
              <span className="pulse-ring absolute inset-0 rounded-full bg-verify" />
              <span className="relative h-2 w-2 rounded-full bg-verify" />
            </span>
            <span className="label-mono">Feed live</span>
          </div>
          <div className="hidden items-center gap-2 border-l border-border pl-5 md:flex">
            <Satellite className="h-3.5 w-3.5 text-signal" />
            <span className="label-mono">Sentinel-2 · Cartosat DEM</span>
          </div>
          <div className="flex items-center gap-2 border-l border-border pl-5">
            <Radio className="h-3.5 w-3.5 text-muted-foreground" />
            <div className="leading-tight">
              <p className="font-mono text-xs text-foreground">Regional Mining Office</p>
              <p className="label-mono">Analyst · Tier 2 clearance</p>
            </div>
          </div>
        </div>
      </div>

      <GlobalSearch open={open} onOpenChange={setOpen} />
    </header>
  );
}
