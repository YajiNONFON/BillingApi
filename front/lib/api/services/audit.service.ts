'use client';

import { apiClient } from '@/lib/api/client';
import type {
  AuditLog,
  PaginatedResponse,
  PaginationParams,
  AuditEntityType,
} from '@/lib/types';

export const auditService = {
  // GET /audit-logs?page&limit&entityType
  async getAuditLogs(params?: {
    page?: number;
    limit?: number;
    entityType?: AuditEntityType;
  }): Promise<{ data: AuditLog[]; total: number }> {
    return apiClient.get('/audit-logs', { params });
  },

  // GET /audit-logs/:entityId?page&limit
  async getAuditLogsByEntityId(
    entityId: string,
    params?: { page?: number; limit?: number }
  ): Promise<{ data: AuditLog[]; total: number }> {
    return apiClient.get(`/audit-logs/${entityId}`, { params });
  },
};
