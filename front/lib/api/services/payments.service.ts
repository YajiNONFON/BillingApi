'use client';

import { apiClient } from '@/lib/api/client';
import type {
  Payment,
  CreatePaymentRequest,
  PaginatedResponse,
  PaginationParams,
} from '@/lib/types';

export const paymentsService = {
  // GET /invoices/:invoiceId/payments
  async getPaymentsByInvoice(
    invoiceId: string,
    params?: { page?: number; limit?: number; search?: string; method?: string }
  ): Promise<{ data: Payment[]; total: number }> {
    return apiClient.get(`/invoices/${invoiceId}/payments`, { params });
  },

  // GET /invoices/:invoiceId/payments/:id
  async getPaymentById(invoiceId: string, id: string): Promise<Payment> {
    return apiClient.get(`/invoices/${invoiceId}/payments/${id}`);
  },

  // POST /invoices/:invoiceId/payments
  async createPayment(invoiceId: string, data: CreatePaymentRequest): Promise<Payment> {
    return apiClient.post(`/invoices/${invoiceId}/payments`, data);
  },

  // DELETE /invoices/:invoiceId/payments/:id
  // Note: payments cannot be updated — only deleted
  async deletePayment(invoiceId: string, id: string): Promise<{ message: string }> {
    return apiClient.delete(`/invoices/${invoiceId}/payments/${id}`);
  },
};
