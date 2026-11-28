"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { clientsService } from "@/lib/api/services/clients.service";
import type {
  PaginationParams,
  CreateClientRequest,
  UpdateClientRequest,
  Client,
} from "@/lib/types";

const CLIENTS_QUERY_KEY = ["clients"];

export function useClients(params?: PaginationParams) {
  const query = useQuery({
    queryKey: [...CLIENTS_QUERY_KEY, params],
    queryFn: () => clientsService.getClients(params),
  });

  const deleteClient = useDeleteClient();

  return {
    data: query.data,
    clients: query.data?.data ?? ([] as Client[]),
    total: query.data?.total ?? 0,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    deleteClient,
  };
}

export function useClient(id: string) {
  return useQuery({
    queryKey: [...CLIENTS_QUERY_KEY, id],
    queryFn: () => clientsService.getClientById(id),
  });
}

export function useCreateClient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateClientRequest) =>
      clientsService.createClient(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLIENTS_QUERY_KEY });
    },
  });
}

export function useUpdateClient(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateClientRequest) =>
      clientsService.updateClient(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLIENTS_QUERY_KEY });
    },
  });
}

export function useDeleteClient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => clientsService.deleteClient(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLIENTS_QUERY_KEY });
    },
  });
}
