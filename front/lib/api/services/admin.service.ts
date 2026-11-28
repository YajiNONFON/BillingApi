"use client";

import { apiClient } from "@/lib/api/client";

export interface AdminOverview {
  users: { total: number; new7d: number; active7d: number };
  logins: { last24h: number; failedLast24h: number };
  content: { clients: number; quotes: number; contracts: number; invoices: number };
  loginsByDay: { day: string; success: number; failed: number }[];
}

export interface AdminUser {
  id: string; email: string; firstName: string; lastName: string; companyName: string; country: string;
  role: "USER" | "ADMIN"; lastLoginAt: string | null; loginCount: number; createdAt: string; deletedAt: string | null;
  _count: { clients: number; invoices: number; quotes: number };
}

export interface LoginEvent {
  id: string; email: string; success: boolean; failureReason: string | null;
  ipAddress: string | null; userAgent: string | null; createdAt: string;
  user: { firstName: string; lastName: string; companyName: string } | null;
}

export const adminService = {
  overview: (): Promise<AdminOverview> => apiClient.get("/admin/overview"),
  users: (params: { page: number; limit: number; q?: string }): Promise<{ data: AdminUser[]; total: number }> =>
    apiClient.get("/admin/users", { params }),
  logins: (params: { page: number; limit: number; status?: string; q?: string }): Promise<{ data: LoginEvent[]; total: number }> =>
    apiClient.get("/admin/logins", { params }),
  setActive: (id: string, active: boolean) => apiClient.patch(`/admin/users/${id}/active`, { active }),
  setRole: (id: string, role: "USER" | "ADMIN") => apiClient.patch(`/admin/users/${id}/role`, { role }),
};
