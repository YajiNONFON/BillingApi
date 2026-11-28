"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { invoicesService } from "@/lib/api/services/invoices.service";
import type {
  PaginationParams,
  CreateInvoiceRequest,
  UpdateInvoiceRequest,
  Invoice,
} from "@/lib/types";

const INVOICES_QUERY_KEY = ["invoices"];

export function useInvoices(params?: PaginationParams) {
  const query = useQuery({
    queryKey: [...INVOICES_QUERY_KEY, params],
    queryFn: () => invoicesService.getInvoices(params),
  });

  const deleteInvoice = useDeleteInvoice();

  return {
    data: query.data,
    invoices: query.data?.data ?? ([] as Invoice[]),
    total: query.data?.total ?? 0,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    deleteInvoice,
  };
}

export function useInvoice(id: string) {
  return useQuery({
    queryKey: [...INVOICES_QUERY_KEY, id],
    queryFn: () => invoicesService.getInvoiceById(id),
  });
}

export function useCreateInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateInvoiceRequest) =>
      invoicesService.createInvoice(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVOICES_QUERY_KEY });
    },
  });
}

export function useUpdateInvoice(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateInvoiceRequest) =>
      invoicesService.updateInvoice(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVOICES_QUERY_KEY });
    },
  });
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => invoicesService.deleteInvoice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVOICES_QUERY_KEY });
    },
  });
}

export function useUpdateInvoiceStatus(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      status:
        | "DRAFT"
        | "SENT"
        | "PARTIALLY_PAID"
        | "PAID"
        | "OVERDUE"
        | "CANCELLED",
    ) => invoicesService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVOICES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...INVOICES_QUERY_KEY, id] });
    },
  });
}
