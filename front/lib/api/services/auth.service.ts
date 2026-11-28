"use client";

import { apiClient } from "@/lib/api/client";
import type {
  AuthResponse,
  User,
  LoginRequest,
  RegisterRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from "@/lib/types";

export const authService = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    return apiClient.post("/auth/login", data);
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    return apiClient.post("/auth/register", data);
  },

  async logout(): Promise<void> {
    await apiClient.post("/auth/logout", {});
  },

  async getProfile(): Promise<User> {
    const response = await apiClient.get<{ user: User }>("/auth/me");
    return response.user;
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await apiClient.patch<{ user: User }>("/auth/me", data);
    return response.user;
  },

  async forgotPassword(
    data: ForgotPasswordRequest,
  ): Promise<{ message: string }> {
    return apiClient.post("/auth/forgot-password", data);
  },

  async resetPassword(
    data: ResetPasswordRequest,
  ): Promise<{ message: string }> {
    return apiClient.post("/auth/reset-password", data);
  },

  async changePassword(
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ): Promise<{ message: string }> {
    return apiClient.patch("/auth/me/password", {
      currentPassword,
      newPassword,
      confirmPassword,
    });
  },

  /** Logo choisi à l'inscription (avant d'avoir un compte). */
  async uploadLogo(file: File): Promise<{ logoUrl: string }> {
    const formData = new FormData();
    formData.append("logo", file);
    return apiClient.post("/auth/upload-logo", formData);
  },

  /** Logo depuis les paramètres (compte connecté). */
  async uploadLogoAuthenticated(file: File): Promise<{ user: User }> {
    const formData = new FormData();
    formData.append("logo", file);
    return apiClient.post("/auth/me/logo", formData);
  },
};
