"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { quotesService } from "@/lib/api/services/quotes.service";
import type {
  PaginationParams,
  CreateQuoteRequest,
  UpdateQuoteRequest,
  Quote,
} from "@/lib/types";

const QUOTES_QUERY_KEY = ["quotes"];

export function useQuotes(params?: PaginationParams) {
  const query = useQuery({
    queryKey: [...QUOTES_QUERY_KEY, params],
    queryFn: () => quotesService.getQuotes(params),
  });

  const deleteQuote = useDeleteQuote();

  return {
    data: query.data,
    quotes: query.data?.data ?? ([] as Quote[]),
    total: query.data?.total ?? 0,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    deleteQuote,
  };
}

export function useQuote(id: string) {
  return useQuery({
    queryKey: [...QUOTES_QUERY_KEY, id],
    queryFn: () => quotesService.getQuoteById(id),
  });
}

export function useCreateQuote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateQuoteRequest) => quotesService.createQuote(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUOTES_QUERY_KEY });
    },
  });
}

export function useUpdateQuote(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateQuoteRequest) =>
      quotesService.updateQuote(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUOTES_QUERY_KEY });
    },
  });
}

export function useDeleteQuote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => quotesService.deleteQuote(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUOTES_QUERY_KEY });
    },
  });
}

export function useUpdateQuoteStatus(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      status:
        | "DRAFT"
        | "SENT"
        | "ACCEPTED"
        | "REJECTED"
        | "EXPIRED"
        | "CANCELLED",
    ) => quotesService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUOTES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...QUOTES_QUERY_KEY, id] });
    },
  });
}
