"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type SolidTone = "primary" | "blue" | "orange" | "red" | "purple" | "grey";

const TONE_BG: Record<SolidTone, string> = {
  primary: "bg-primary text-primary-foreground",
  blue: "bg-chart-2 text-white dark:text-background",
  orange: "bg-chart-3 text-white dark:text-background",
  red: "bg-chart-4 text-white dark:text-background",
  purple: "bg-chart-5 text-white dark:text-background",
  grey: "bg-chart-6 text-white dark:text-background",
};

/** Pastille d'icône pleine (fond de couleur, icône blanche) : remplace les anciens fonds pastel. */
export function SolidIcon({ icon: Icon, tone = "primary", className, iconClassName, round = true }: {
  icon: LucideIcon; tone?: SolidTone; className?: string; iconClassName?: string; round?: boolean;
}) {
  return (
    <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center", round ? "rounded-full" : "rounded-xl", TONE_BG[tone], className)}>
      <Icon className={cn("size-5", iconClassName)} />
    </span>
  );
}

export interface Tile { label: string; value: string; hint?: string; icon: LucideIcon; tone?: SolidTone }

/** Bandeau d'indicateurs affiché au-dessus d'une liste. */
export function StatTiles({ tiles }: { tiles: Tile[] }) {
  return (
    <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
      {tiles.map((t) => (
        <div key={t.label} className="surface flex flex-col items-start gap-2.5 p-3.5 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
          <SolidIcon icon={t.icon} tone={t.tone} className="size-10 sm:size-11" />
          <div className="min-w-0 max-w-full">
            <p className="truncate text-xs text-muted-foreground">{t.label}</p>
            <p className="font-display text-[15px] font-semibold tabular sm:truncate sm:text-lg">{t.value}</p>
            {t.hint && <p className="truncate text-[11px] text-muted-foreground">{t.hint}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

/** « dans 5 j », « il y a 2 j », « aujourd'hui » à partir d'une date. */
export function relativeDays(date: string | null | undefined): { label: string; days: number } | null {
  if (!date) return null;
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((start(d) - start(new Date())) / 86400000);
  if (days === 0) return { label: "aujourd’hui", days };
  if (days > 0) return { label: `dans ${days} j`, days };
  return { label: `il y a ${-days} j`, days };
}

/** Regroupe des éléments par clé en conservant l'ordre d'apparition. */
export function groupBy<T>(items: T[], key: (x: T) => string): { key: string; items: T[] }[] {
  const out: { key: string; items: T[] }[] = [];
  const idx = new Map<string, number>();
  for (const it of items) {
    const k = key(it);
    if (!idx.has(k)) { idx.set(k, out.length); out.push({ key: k, items: [] }); }
    out[idx.get(k)!].items.push(it);
  }
  return out;
}
