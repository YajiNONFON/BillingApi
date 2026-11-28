"use client";

import { useQuery } from "@tanstack/react-query";
import { invoicesService } from "@/lib/api/services/invoices.service";
import { quotesService } from "@/lib/api/services/quotes.service";
import type { Invoice, Quote } from "@/lib/types";

const PAGE = 100; // maximum accepté par l'API
const MAX_PAGES = 20; // garde-fou : 2 000 documents

async function fetchAll<T>(fetcher: (p: { page: number; limit: number }) => Promise<{ data: T[]; total: number }>): Promise<T[]> {
  const first = await fetcher({ page: 1, limit: PAGE });
  const pages = Math.min(MAX_PAGES, Math.ceil(first.total / PAGE));
  if (pages <= 1) return first.data;
  const rest = await Promise.all(Array.from({ length: pages - 1 }, (_, i) => fetcher({ page: i + 2, limit: PAGE })));
  return [...first.data, ...rest.flatMap((r) => r.data)];
}

// Les clés commencent par « invoices » / « quotes » : toute création ou modification les invalide automatiquement.
export const useAllInvoices = () =>
  useQuery<Invoice[]>({ queryKey: ["invoices", "all"], queryFn: () => fetchAll((p) => invoicesService.getInvoices(p)) });

export const useAllQuotes = () =>
  useQuery<Quote[]>({ queryKey: ["quotes", "all"], queryFn: () => fetchAll((p) => quotesService.getQuotes(p)) });
