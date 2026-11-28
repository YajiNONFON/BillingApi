"use client";

import { keepPreviousData, useQueries } from "@tanstack/react-query";

/**
 * Liste à chargement progressif (« Voir plus ») : chaque page est une requête distincte,
 * les pages 1..N sont affichées bout à bout. Les invalidations rafraîchissent toutes les pages visibles.
 * `params.page` est la dernière page demandée ; l'appelant la remet à 1 quand un filtre change.
 */
export function useList<T, P extends { page?: number }>(
  key: string,
  params: P,
  fetcher: (params: P) => Promise<{ data: T[]; total: number }>,
) {
  const last = Math.max(1, params.page ?? 1);
  const results = useQueries({
    queries: Array.from({ length: last }, (_, i) => {
      const p = { ...params, page: i + 1 };
      return {
        queryKey: [key, p],
        queryFn: () => fetcher(p),
        placeholderData: keepPreviousData,
      };
    }),
  });
  const first = results[0];
  const tail = results[results.length - 1];
  const seen = new Set<string>();
  const items: T[] = [];
  for (const r of results) {
    for (const it of r.data?.data ?? []) {
      const id = (it as { id?: string }).id;
      if (id) { if (seen.has(id)) continue; seen.add(id); }
      items.push(it);
    }
  }
  const total = tail.data?.total ?? first.data?.total ?? 0;
  return {
    items,
    total,
    isLoading: first.isLoading,
    isFetching: results.some((r) => r.isFetching),
    isError: results.some((r) => r.isError) && items.length === 0,
    error: results.find((r) => r.error)?.error,
    refetch: () => results.forEach((r) => r.refetch()),
  };
}
