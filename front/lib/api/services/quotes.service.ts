'use client';

import { apiClient } from '@/lib/api/client';
import type {
  Quote,
  CreateQuoteRequest,
  UpdateQuoteRequest,
  PaginatedResponse,
  PaginationParams,
} from '@/lib/types';

export const quotesService = {
  async getQuotes(params?: PaginationParams): Promise<PaginatedResponse<Quote>> {
    return apiClient.get('/quotes', { params });
  },

  async getQuoteById(id: string): Promise<Quote> {
    return apiClient.get(`/quotes/${id}`);
  },

  async createQuote(data: CreateQuoteRequest): Promise<Quote> {
    return apiClient.post('/quotes', data);
  },

  async updateQuote(id: string, data: UpdateQuoteRequest): Promise<Quote> {
    return apiClient.patch(`/quotes/${id}`, data);
  },

  async deleteQuote(id: string): Promise<{ message: string }> {
    return apiClient.delete(`/quotes/${id}`);
  },

  async updateStatus(id: string, status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED' | 'CANCELLED'): Promise<Quote> {
    return apiClient.patch(`/quotes/${id}/status`, { status });
  },

  async downloadQuotePDF(id: string): Promise<Blob> {
    const response = await apiClient.getInstance().get(`/quotes/${id}/pdf`, {
      responseType: 'blob',
    });
    return response.data;
  },
};
