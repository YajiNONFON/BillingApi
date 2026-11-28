'use client';

import { apiClient } from '@/lib/api/client';
import type {
  Receipt,
  PaginatedResponse,
  PaginationParams,
} from '@/lib/types';

export const receiptsService = {
  // GET /receipts?page&limit&search
  // Note: Receipts are READ ONLY - created automatically when invoice is PAID
  async getReceipts(params?: PaginationParams): Promise<PaginatedResponse<Receipt>> {
    return apiClient.get('/receipts', { params });
  },

  // GET /receipts/:id
  async getReceiptById(id: string): Promise<Receipt> {
    return apiClient.get(`/receipts/${id}`);
  },

  // GET /receipts/:id/pdf
  async downloadReceiptPDF(id: string): Promise<Blob> {
    const response = await apiClient.getInstance().get(`/receipts/${id}/pdf`, {
      responseType: 'blob',
    });
    return response.data;
  },
};
