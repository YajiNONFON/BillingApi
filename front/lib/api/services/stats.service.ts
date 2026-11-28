"use client";

import { apiClient } from "@/lib/api/client";

export interface CurrencySummary {
  currency: string;
  billed: number;
  collected: number;
  outstanding: number;
  overdue: number;
}

export interface StatsSummary {
  currencies: CurrencySummary[];
  invoiceCounts: Record<string, number>;
  monthly: { month: string; currency: string; amount: number }[];
  counts: { clients: number; quotesPending: number; contractsPending: number };
  recentInvoices: {
    id: string; invoiceNumber: string; status: string; total: number; currency: string;
    dueDate: string | null; createdAt: string; client: { name: string };
  }[];
  overdueInvoices: {
    id: string; invoiceNumber: string; amountDue: number; currency: string;
    dueDate: string | null; client: { name: string };
  }[];
}

export const statsService = {
  getSummary: (): Promise<StatsSummary> => apiClient.get("/stats/summary"),
};
