'use client';

import { apiClient } from '@/lib/api/client';
import type {
  Client,
  CreateClientRequest,
  UpdateClientRequest,
  PaginatedResponse,
  PaginationParams,
} from '@/lib/types';

export const clientsService = {
  async getClients(params?: PaginationParams): Promise<PaginatedResponse<Client>> {
    return apiClient.get('/clients', { params });
  },

  async getClientById(id: string): Promise<Client> {
    return apiClient.get(`/clients/${id}`);
  },

  async createClient(data: CreateClientRequest): Promise<Client> {
    return apiClient.post('/clients', data);
  },

  async updateClient(id: string, data: UpdateClientRequest): Promise<Client> {
    return apiClient.patch(`/clients/${id}`, data);
  },

  async deleteClient(id: string): Promise<{ message: string }> {
    return apiClient.delete(`/clients/${id}`);
  },
};
