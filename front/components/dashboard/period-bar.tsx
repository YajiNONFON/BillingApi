"use client";

import { useState } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { PERIOD_OPTIONS, usePeriod } from "@/lib/stores/period.store";
import { cn } from "@/lib/utils";

function CustomRange() {
  const { key, from, to, setCustom } = usePeriod();
  const [open, setOpen] = useState(false);
  const [a, setA] = useState(from);
  const [b, setB] = useState(to);
  const invalid = !a || !b || a > b;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          aria-label="Choisir des dates précises"
          className={cn("grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground", key === "custom" && "bg-accent text-accent-foreground")}
        >
          <CalendarDays className="size-[18px]" aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 space-y-3">
        <p className="text-sm font-semibold">Période personnalisée</p>
        <label className="block text-xs text-muted-foreground">Du
          <input type="date" value={a} max={b || undefined} onChange={(e) => setA(e.target.value)} className="mt-1 h-10 w-full rounded-lg border bg-background px-3 text-sm text-foreground" />
        </label>
        <label className="block text-xs text-muted-foreground">Au
          <input type="date" value={b} min={a || undefined} onChange={(e) => setB(e.target.value)} className="mt-1 h-10 w-full rounded-lg border bg-background px-3 text-sm text-foreground" />
        </label>
        <Button className="w-full" disabled={invalid} onClick={() => { setCustom(a, b); setOpen(false); }}>Appliquer</Button>
      </PopoverContent>
    </Popover>
  );
}

/** Barre de période, comme dans la référence : pastilles + calendrier. Pilote tout le tableau de bord. */
export function PeriodBar({ className }: { className?: string }) {
  const { key, setPreset } = usePeriod();
  return (
    <div role="tablist" aria-label="Période" className={cn("flex items-center gap-1 rounded-full border bg-card p-1 shadow-sm", className)}>
      {PERIOD_OPTIONS.map((o) => (
        <button
          key={o.key} role="tab" aria-selected={key === o.key} onClick={() => setPreset(o.key)}
          className={cn(
            "shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
            key === o.key ? "border-primary/40 bg-accent text-accent-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
      <span className="mx-1 h-6 w-px shrink-0 bg-border" aria-hidden />
      <CustomRange />
    </div>
  );
}

/** Petit menu déroulant « 30 jours » des cartes (change la période globale). */
export function PeriodSelect() {
  const { key, from, to, setPreset } = usePeriod();
  const label = key === "custom" ? `${from.slice(5).split("-").reverse().join("/")} → ${to.slice(5).split("-").reverse().join("/")}` : PERIOD_OPTIONS.find((o) => o.key === key)!.short;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex h-9 items-center gap-2 rounded-lg border bg-card px-3 text-sm text-foreground shadow-xs hover:bg-muted">
        {label} <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {PERIOD_OPTIONS.map((o) => <DropdownMenuItem key={o.key} onClick={() => setPreset(o.key)}>{o.label}</DropdownMenuItem>)}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
