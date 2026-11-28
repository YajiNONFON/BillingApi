'use client';

import { apiClient } from '@/lib/api/client';
import type {
  Contract,
  CreateContractRequest,
  UpdateContractRequest,
  PaginatedResponse,
  PaginationParams,
} from '@/lib/types';

export const contractsService = {
  async getContracts(params?: PaginationParams): Promise<PaginatedResponse<Contract>> {
    return apiClient.get('/contracts', { params });
  },

  async getContractById(id: string): Promise<Contract> {
    return apiClient.get(`/contracts/${id}`);
  },

  async createContract(data: CreateContractRequest): Promise<Contract> {
    return apiClient.post('/contracts', data);
  },

  async updateContract(id: string, data: UpdateContractRequest): Promise<Contract> {
    return apiClient.patch(`/contracts/${id}`, data);
  },

  async deleteContract(id: string): Promise<{ message: string }> {
    return apiClient.delete(`/contracts/${id}`);
  },

  async updateStatus(id: string, status: 'DRAFT' | 'SENT' | 'SIGNED' | 'CANCELLED'): Promise<Contract> {
    return apiClient.patch(`/contracts/${id}/status`, { status });
  },

  async downloadContractPDF(id: string): Promise<Blob> {
    const response = await apiClient.getInstance().get(`/contracts/${id}/pdf`, {
      responseType: 'blob',
    });
    return response.data;
  },
};
