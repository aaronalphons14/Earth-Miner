import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  Gauge,
  History,
  Layers,
  Map,
  Mountain,
  Radar,
  Settings,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { TopBar } from "@/components/sentinel/TopBar";

const nav = [
  { to: "/", label: "Command", icon: Gauge },
  { to: "/leases", label: "Leases", icon: Map },
  { to: "/detections", label: "Detections", icon: Radar },
  { to: "/imagery", label: "Imagery", icon: Layers },
  { to: "/terrain", label: "Terrain", icon: Mountain },
  { to: "/inspections", label: "Inspections", icon: ClipboardList },
  { to: "/history", label: "History", icon: History },
  { to: "/reports", label: "Reports", icon: FileText },
] as const;

export function AppShell({
  children,
  title,
  subtitle,
  actions,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen">
      <TopBar />
      <div className="flex">
        <aside
          className={`sticky top-[61px] z-20 hidden h-[calc(100vh-61px)] shrink-0 flex-col border-r border-border bg-background/60 backdrop-blur transition-[width] md:flex ${
            collapsed ? "w-[64px]" : "w-[212px]"
          }`}
        >
          <nav className="flex-1 space-y-1 p-2.5">
            {nav.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                title={label}
                activeOptions={{ exact: to === "/" }}
                activeProps={{
                  className: "bg-accent text-accent-foreground border-l-signal",
                }}
                className="flex items-center gap-3 rounded-sm border-l-2 border-l-transparent px-2.5 py-2 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground"
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{label}</span>}
              </Link>
            ))}
          </nav>

          <div className="space-y-1 border-t border-border p-2.5">
            <div
              className="flex items-center gap-3 rounded-sm px-2.5 py-2"
              title="System status: all subsystems nominal"
            >
              <Activity className="h-4 w-4 shrink-0 text-verify" />
              {!collapsed && (
                <div className="leading-tight">
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-foreground">
                    System status
                  </p>
                  <p className="font-mono text-[0.6rem] text-verify">All subsystems nominal</p>
                </div>
              )}
            </div>
            <button className="flex w-full items-center gap-3 rounded-sm px-2.5 py-2 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground">
              <Settings className="h-4 w-4 shrink-0" />
              {!collapsed && "Settings"}
            </button>
            <button className="flex w-full items-center gap-3 rounded-sm px-2.5 py-2 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground">
              <UserRound className="h-4 w-4 shrink-0" />
              {!collapsed && "Profile"}
            </button>
            <button
              onClick={() => setCollapsed((c) => !c)}
              className="mt-1 flex w-full items-center gap-3 rounded-sm border border-border px-2.5 py-1.5 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:bg-secondary"
            >
              {collapsed ? (
                <ChevronRight className="h-3.5 w-3.5" />
              ) : (
                <>
                  <ChevronLeft className="h-3.5 w-3.5" /> Collapse
                </>
              )}
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <nav className="flex gap-1 overflow-x-auto border-b border-border px-3 py-2 md:hidden">
            {nav.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: to === "/" }}
                activeProps={{ className: "bg-accent text-accent-foreground" }}
                className="shrink-0 rounded-sm px-2.5 py-1.5 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>

          <main className="mx-auto max-w-[1600px] space-y-4 px-4 py-5 md:px-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-semibold">{title}</h1>
                {subtitle && (
                  <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{subtitle}</p>
                )}
              </div>
              {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
            </div>
            {children}
          </main>

          <footer className="mt-6 border-t border-border">
            <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-5">
              <p className="font-display text-xs font-bold tracking-[0.22em]">MINESENTINEL</p>
              <p className="flex items-center gap-2 font-mono text-[0.7rem] text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-verify" />
                Automated detection is an inspection lead and does not independently establish a
                legal violation.
              </p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
