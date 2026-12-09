import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { inspections, leases } from "@/data/mock";

export function GlobalSearch({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Search leases, operators, inspection leads…" />
      <CommandList>
        <CommandEmpty>No records matched.</CommandEmpty>
        <CommandGroup heading="Leases">
          {leases.map((l) => (
            <CommandItem
              key={l.id}
              value={`${l.id} ${l.operator} ${l.location}`}
              onSelect={() => {
                onOpenChange(false);
                navigate({ to: "/leases/$leaseId", params: { leaseId: l.id } });
              }}
            >
              <span className="font-mono text-xs text-signal">{l.id}</span>
              <span className="ml-2">{l.operator}</span>
              <span className="ml-auto font-mono text-[0.7rem] text-muted-foreground">
                {l.location}
              </span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Inspection leads">
          {inspections.map((i) => (
            <CommandItem
              key={i.id}
              value={`${i.id} ${i.operator} ${i.leaseId}`}
              onSelect={() => {
                onOpenChange(false);
                navigate({ to: "/inspections", search: { case: i.id } });
              }}
            >
              <span className="font-mono text-xs text-signal">{i.id}</span>
              <span className="ml-2">{i.leaseId}</span>
              <span className="ml-auto font-mono text-[0.7rem] text-muted-foreground">
                {i.priority.toUpperCase()}
              </span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
