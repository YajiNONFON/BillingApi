import { Prisma } from "../../../generated/prisma/client";
import { prisma } from "../../infrastructure/database/prisma";

const num = (value: Prisma.Decimal | number | null | undefined): number =>
  value === null || value === undefined ? 0 : Number(value);

export interface CurrencySummary {
  currency: string;
  billed: number; // total des factures envoyées (hors brouillons / annulées)
  collected: number; // encaissé
  outstanding: number; // reste à encaisser (envoyées, partielles, en retard)
  overdue: number; // dont en retard
}

export const statsService = {
  async summary(userId: string) {
    const since = new Date();
    since.setMonth(since.getMonth() - 5);
    since.setDate(1);
    since.setHours(0, 0, 0, 0);

    const [grouped, monthly, clients, quotesPending, contractsPending, recent, overdue] =
      await Promise.all([
        prisma.invoice.groupBy({
          by: ["currency", "status"],
          where: { userId, deletedAt: null },
          _sum: { total: true, amountPaid: true, amountDue: true },
          _count: { _all: true },
        }),
        prisma.$queryRaw<{ month: Date; currency: string; amount: Prisma.Decimal }[]>(
          Prisma.sql`
            SELECT date_trunc('month', p.paid_at) AS month, p.currency, SUM(p.amount) AS amount
            FROM payments p
            JOIN invoices i ON i.id = p.invoice_id
            WHERE i.user_id = ${userId} AND i.deleted_at IS NULL AND p.paid_at >= ${since}
            GROUP BY 1, 2
            ORDER BY 1`,
        ),
        prisma.client.count({ where: { userId, deletedAt: null } }),
        prisma.quote.count({ where: { userId, deletedAt: null, status: "SENT" } }),
        prisma.contract.count({ where: { userId, deletedAt: null, status: "SENT" } }),
        prisma.invoice.findMany({
          where: { userId, deletedAt: null },
          orderBy: { createdAt: "desc" },
          take: 5,
          select: {
            id: true, invoiceNumber: true, status: true, total: true, currency: true,
            dueDate: true, createdAt: true, client: { select: { name: true } },
          },
        }),
        prisma.invoice.findMany({
          where: { userId, deletedAt: null, status: "OVERDUE" },
          orderBy: { dueDate: "asc" },
          take: 5,
          select: {
            id: true, invoiceNumber: true, amountDue: true, currency: true, dueDate: true,
            client: { select: { name: true } },
          },
        }),
      ]);

    const byCurrency = new Map<string, CurrencySummary>();
    const entry = (currency: string) => {
      if (!byCurrency.has(currency)) {
        byCurrency.set(currency, { currency, billed: 0, collected: 0, outstanding: 0, overdue: 0 });
      }
      return byCurrency.get(currency)!;
    };

    const invoiceCounts: Record<string, number> = {};
    for (const row of grouped) {
      invoiceCounts[row.status] = (invoiceCounts[row.status] ?? 0) + row._count._all;
      if (row.status === "DRAFT" || row.status === "CANCELLED") continue;
      const e = entry(row.currency);
      e.billed += num(row._sum.total);
      e.collected += num(row._sum.amountPaid);
      if (row.status !== "PAID") e.outstanding += num(row._sum.amountDue);
      if (row.status === "OVERDUE") e.overdue += num(row._sum.amountDue);
    }

    // Devise principale = celle qui a le plus de facturation.
    const currencies = [...byCurrency.values()].sort((a, b) => b.billed - a.billed);

    return {
      currencies,
      invoiceCounts,
      monthly: monthly.map((m) => ({
        month: m.month.toISOString().slice(0, 7),
        currency: m.currency,
        amount: num(m.amount),
      })),
      counts: { clients, quotesPending, contractsPending },
      recentInvoices: recent.map((i) => ({ ...i, total: num(i.total) })),
      overdueInvoices: overdue.map((i) => ({ ...i, amountDue: num(i.amountDue) })),
    };
  },
};
