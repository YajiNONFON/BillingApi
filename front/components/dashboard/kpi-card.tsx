import type { LucideIcon } from "lucide-react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

/** Variation « ↑ +12,5 % ». `inverse` : une hausse est une mauvaise nouvelle (retards, impayés). */
export function Delta({ value, inverse = false, className }: { value: number | null | undefined; inverse?: boolean; className?: string }) {
  if (value === null || value === undefined || !Number.isFinite(value)) return <span className={cn("text-xs text-muted-foreground", className)}>—</span>;
  const up = value >= 0;
  const good = inverse ? !up : up;
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap text-sm font-medium tabular", good ? "text-success" : "text-destructive", className)}>
      <Icon className="size-3.5" aria-hidden />
      {up ? "+" : ""}{value.toFixed(1).replace(".", ",")} %
      <span className="sr-only"> par rapport à la période précédente</span>
    </span>
  );
}

export interface KpiRow { label: string; value: string; delta?: number | null; inverse?: boolean }

export function KpiCard({
  icon: Icon, tint, label, value, delta, chart, rows, className,
}: {
  className?: string;
  icon: LucideIcon; tint: string; label: string; value: string; delta: number | null; chart: React.ReactNode; rows: KpiRow[];
}) {
  return (
    <section className={cn("surface p-5", className)} aria-label={label}>
      <div className="flex items-center gap-3">
        <span className={cn("grid size-11 shrink-0 place-items-center rounded-full text-white dark:text-background", tint)}>
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-medium">{label}</p>
          <Delta value={delta} />
        </div>
        <div className="h-11 w-24 shrink-0">{chart}</div>
      </div>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-1.5 font-display text-[1.75rem] font-semibold leading-tight tabular">
        {(() => {
          const m = value.match(/^([\d\s\u202f\u00a0.,]+?)\s+(\D.*)$/);
          return m ? <><span>{m[1]}</span><span className="text-sm font-medium text-muted-foreground">{m[2]}</span></> : value;
        })()}
      </p>
      <dl className="mt-4 divide-y border-t">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <dt className="text-sm text-muted-foreground">{r.label}</dt>
              <dd className="mt-0.5 text-base font-semibold tabular">{r.value}</dd>
            </div>
            <Delta value={r.delta} inverse={r.inverse} />
          </div>
        ))}
      </dl>
    </section>
  );
}
