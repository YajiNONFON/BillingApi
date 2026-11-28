import type { Invoice, Quote } from "@/lib/types";
import type { Range } from "@/lib/stores/period.store";

/** Variation en % par rapport à la période précédente ; null quand la comparaison n'a pas de sens (base à 0). */
export const pct = (cur: number, prev: number): number | null => (prev > 0 ? ((cur - prev) / prev) * 100 : null);

const inRange = (iso: string, r: Range) => {
  const t = new Date(iso).getTime();
  return t >= r.from.getTime() && t <= r.to.getTime();
};

const isIssued = (i: Invoice) => i.status !== "DRAFT" && i.status !== "CANCELLED";
const isSentQuote = (q: Quote) => q.status !== "DRAFT" && q.status !== "CANCELLED";

export interface PeriodMetrics {
  billed: number;
  collected: number;
  outstanding: number;
  issuedCount: number;
  avgBasket: number;
  overdueCount: number;
  overdueAmount: number;
  paidCount: number;
  collectionRate: number; // % encaissé sur facturé
  quotesCount: number;
  quotesValue: number;
  quotesAccepted: number;
  acceptanceRate: number;
}

export function metricsFor(invoices: Invoice[], quotes: Quote[], currency: string, range: Range): PeriodMetrics {
  const inv = invoices.filter((i) => i.currency === currency && isIssued(i) && inRange(i.issueDate, range));
  const qts = quotes.filter((q) => q.currency === currency && isSentQuote(q) && inRange(q.createdAt, range));
  const sum = (xs: Invoice[], f: (i: Invoice) => number) => xs.reduce((s, i) => s + (Number(f(i)) || 0), 0);
  const billed = sum(inv, (i) => i.total);
  const collected = sum(inv, (i) => i.amountPaid);
  const overdue = inv.filter((i) => i.status === "OVERDUE");
  const accepted = qts.filter((q) => q.status === "ACCEPTED").length;
  return {
    billed,
    collected,
    outstanding: sum(inv.filter((i) => i.status !== "PAID"), (i) => i.amountDue),
    issuedCount: inv.length,
    avgBasket: inv.length ? billed / inv.length : 0,
    overdueCount: overdue.length,
    overdueAmount: sum(overdue, (i) => i.amountDue),
    paidCount: inv.filter((i) => i.status === "PAID").length,
    collectionRate: billed > 0 ? (collected / billed) * 100 : 0,
    quotesCount: qts.length,
    quotesValue: qts.reduce((s, q) => s + (Number(q.total) || 0), 0),
    quotesAccepted: accepted,
    acceptanceRate: qts.length ? (accepted / qts.length) * 100 : 0,
  };
}

/** Découpe la plage en `n` tranches égales et additionne `value` de chaque document dans sa tranche (mini-courbes). */
export function buckets<T>(items: T[], getDate: (x: T) => string, value: (x: T) => number, range: Range, n = 12): number[] {
  const span = range.to.getTime() - range.from.getTime() + 1;
  const out = Array<number>(n).fill(0);
  for (const it of items) {
    const t = new Date(getDate(it)).getTime();
    if (t < range.from.getTime() || t > range.to.getTime()) continue;
    const idx = Math.min(n - 1, Math.floor(((t - range.from.getTime()) / span) * n));
    out[idx] += value(it);
  }
  return out;
}

export function invoiceStatusCounts(invoices: Invoice[], currency: string, range: Range) {
  const counts: Record<string, number> = {};
  for (const i of invoices) {
    if (i.currency !== currency || i.status === "CANCELLED" || !inRange(i.issueDate, range)) continue;
    counts[i.status] = (counts[i.status] ?? 0) + 1;
  }
  return counts;
}

export function quoteStatusCounts(quotes: Quote[], currency: string, range: Range) {
  const counts: Record<string, number> = {};
  for (const q of quotes) {
    if (q.currency !== currency || q.status === "CANCELLED" || !inRange(q.createdAt, range)) continue;
    counts[q.status] = (counts[q.status] ?? 0) + 1;
  }
  return counts;
}

export function topClients(invoices: Invoice[], currency: string, range: Range, n = 5) {
  const by = new Map<string, number>();
  for (const i of invoices) {
    if (i.currency !== currency || !isIssued(i) || !inRange(i.issueDate, range)) continue;
    by.set(i.client?.name ?? "—", (by.get(i.client?.name ?? "—") ?? 0) + (Number(i.total) || 0));
  }
  return [...by.entries()].map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount).slice(0, n);
}

/** Devise principale = celle qui a le plus de facturation émise. */
export function mainCurrency(invoices: Invoice[]): string[] {
  const by = new Map<string, number>();
  for (const i of invoices) if (isIssued(i)) by.set(i.currency, (by.get(i.currency) ?? 0) + (Number(i.total) || 0));
  return [...by.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c);
}
