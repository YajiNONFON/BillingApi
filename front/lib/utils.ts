import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Montant formaté à la française. Le franc CFA n'a pas de décimales. */
/** L'espace fine insécable (U+202F) manque à beaucoup de polices : on la remplace par l'espace insécable classique. */
const spaces = (t: string) => t.replace(/\u202f/g, "\u00a0");

export function formatCurrency(
  amount: number | string | null | undefined,
  currency: string = "XOF",
): string {
  const value = typeof amount === "string" ? parseFloat(amount) : (amount ?? 0);
  if (!Number.isFinite(value)) return "—";

  if (currency === "XOF" || currency === "XAF") {
    return `${spaces(Math.round(value).toLocaleString("fr-FR"))}\u00a0F\u00a0CFA`;
  }
  try {
    return spaces(new Intl.NumberFormat("fr-FR", { style: "currency", currency }).format(value));
  } catch {
    return `${spaces(value.toLocaleString("fr-FR"))} ${currency}`;
  }
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateTime(date: string | Date | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/** « il y a 3 min », « hier »… */
export function timeAgo(date: string | Date | null | undefined): string {
  if (!date) return "jamais";
  const d = typeof date === "string" ? new Date(date) : date;
  const diff = (d.getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [3600, "minute"],
    [86400, "hour"],
    [604800, "day"],
    [2629800, "week"],
    [31557600, "month"],
  ];
  let unitSeconds = 1;
  for (const [limit, unit] of steps) {
    if (Math.abs(diff) < limit) {
      return rtf.format(Math.round(diff / unitSeconds), unit);
    }
    unitSeconds = limit;
  }
  return rtf.format(Math.round(diff / 31557600), "year");
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
