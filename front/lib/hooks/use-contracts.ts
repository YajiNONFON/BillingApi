"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { contractsService } from "@/lib/api/services/contracts.service";
import type {
  PaginationParams,
  CreateContractRequest,
  UpdateContractRequest,
  Contract,
} from "@/lib/types";

const CONTRACTS_QUERY_KEY = ["contracts"];

export function useContracts(params?: PaginationParams) {
  const query = useQuery({
    queryKey: [...CONTRACTS_QUERY_KEY, params],
    queryFn: () => contractsService.getContracts(params),
  });

  const deleteContract = useDeleteContract();

  return {
    data: query.data,
    contracts: query.data?.data ?? ([] as Contract[]),
    total: query.data?.total ?? 0,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    deleteContract,
  };
}

export function useContract(id: string) {
  return useQuery({
    queryKey: [...CONTRACTS_QUERY_KEY, id],
    queryFn: () => contractsService.getContractById(id),
  });
}

export function useCreateContract() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateContractRequest) =>
      contractsService.createContract(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONTRACTS_QUERY_KEY });
    },
  });
}

export function useUpdateContract(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateContractRequest) =>
      contractsService.updateContract(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONTRACTS_QUERY_KEY });
    },
  });
}

export function useDeleteContract() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => contractsService.deleteContract(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONTRACTS_QUERY_KEY });
    },
  });
}

export function useUpdateContractStatus(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (status: "DRAFT" | "SENT" | "SIGNED" | "CANCELLED") =>
      contractsService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONTRACTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...CONTRACTS_QUERY_KEY, id] });
    },
  });
}
