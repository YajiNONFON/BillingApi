"use client";

import { create } from "zustand";

export type PeriodKey = "7d" | "30d" | "3m" | "6m" | "12m" | "custom";

export const PERIOD_OPTIONS: { key: Exclude<PeriodKey, "custom">; label: string; short: string; days: number }[] = [
  { key: "7d", label: "7 derniers jours", short: "7 jours", days: 7 },
  { key: "30d", label: "30 derniers jours", short: "30 jours", days: 30 },
  { key: "3m", label: "3 mois", short: "3 mois", days: 90 },
  { key: "6m", label: "6 mois", short: "6 mois", days: 182 },
  { key: "12m", label: "12 mois", short: "12 mois", days: 365 },
];

interface PeriodState {
  key: PeriodKey;
  from: string; // AAAA-MM-JJ, utilisé seulement en mode « custom »
  to: string;
  setPreset: (key: Exclude<PeriodKey, "custom">) => void;
  setCustom: (from: string, to: string) => void;
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const usePeriod = create<PeriodState>((set) => ({
  key: "30d",
  from: iso(new Date(Date.now() - 29 * 86400000)),
  to: iso(new Date()),
  setPreset: (key) => set({ key }),
  setCustom: (from, to) => set({ key: "custom", from, to }),
}));

export interface Range { from: Date; to: Date; label: string }

/** Plage courante et plage précédente de même durée (pour les variations en %). */
export function resolveRange(key: PeriodKey, from: string, to: string): { current: Range; previous: Range } {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  let start: Date;
  let label: string;
  let stop = end;
  if (key === "custom") {
    start = new Date(`${from}T00:00:00`);
    stop = new Date(`${to}T23:59:59.999`);
    label = "période choisie";
  } else {
    const opt = PERIOD_OPTIONS.find((o) => o.key === key)!;
    start = new Date(end.getTime() - opt.days * 86400000 + 1);
    start.setHours(0, 0, 0, 0);
    label = opt.short;
  }
  const span = stop.getTime() - start.getTime() + 1;
  return {
    current: { from: start, to: stop, label },
    previous: { from: new Date(start.getTime() - span), to: new Date(start.getTime() - 1), label: "période précédente" },
  };
}
