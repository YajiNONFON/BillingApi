'use client';

import { apiClient } from '@/lib/api/client';
import type {
  Invoice,
  CreateInvoiceRequest,
  UpdateInvoiceRequest,
  PaginatedResponse,
  PaginationParams,
} from '@/lib/types';

export const invoicesService = {
  async getInvoices(params?: PaginationParams): Promise<PaginatedResponse<Invoice>> {
    return apiClient.get('/invoices', { params });
  },

  async getInvoiceById(id: string): Promise<Invoice> {
    return apiClient.get(`/invoices/${id}`);
  },

  async createInvoice(data: CreateInvoiceRequest): Promise<Invoice> {
    return apiClient.post('/invoices', data);
  },

  async updateInvoice(id: string, data: UpdateInvoiceRequest): Promise<Invoice> {
    return apiClient.patch(`/invoices/${id}`, data);
  },

  async deleteInvoice(id: string): Promise<{ message: string }> {
    return apiClient.delete(`/invoices/${id}`);
  },

  async updateStatus(id: string, status: 'DRAFT' | 'SENT' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'CANCELLED'): Promise<Invoice> {
    return apiClient.patch(`/invoices/${id}/status`, { status });
  },

  async downloadInvoicePDF(id: string): Promise<Blob> {
    const response = await apiClient.getInstance().get(`/invoices/${id}/pdf`, {
      responseType: 'blob',
    });
    return response.data;
  },
};
