"use client";

import axios, { AxiosError, AxiosInstance, AxiosRequestConfig, InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "@/lib/stores/auth.store";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

/**
 * Routes d'authentification : une 401 y signifie « identifiants refusés » ou
 * « pas de session », JAMAIS « jeton expiré ». On ne tente donc PAS de refresh dessus.
 * (C'est l'ancien bug : un mauvais mot de passe déclenchait un refresh, qui échouait,
 * déconnectait l'utilisateur et masquait l'erreur d'origine.)
 */
const NO_REFRESH_ROUTES = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
  "/auth/forgot-password",
  "/auth/reset-password",
];

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const instance: AxiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  // Render gratuit peut mettre ~1 minute à se réveiller.
  timeout: 70_000,
  headers: { "Content-Type": "application/json" },
});

// Un seul refresh à la fois, partagé par toutes les requêtes qui échouent en 401.
let refreshPromise: Promise<string> | null = null;

export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<{ accessToken: string }>(`${API_URL}/auth/refresh`, undefined, {
        withCredentials: true,
        timeout: 70_000,
      })
      .then((res) => {
        useAuthStore.getState().setToken(res.data.accessToken);
        return res.data.accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

instance.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // Envoi de fichier : l'instance force « application/json », ce qui fait convertir le FormData en JSON
  // par axios (le fichier disparaît). On retire l'en-tête pour que le navigateur pose multipart + boundary.
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    config.headers.delete("Content-Type");
  }
  return config;
});

instance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const status = error.response?.status;
    const url = original?.url ?? "";
    const skip = NO_REFRESH_ROUTES.some((route) => url.includes(route));

    if (status !== 401 || !original || original._retry || skip) {
      return Promise.reject(error);
    }

    original._retry = true;
    try {
      const token = await refreshAccessToken();
      original.headers.Authorization = `Bearer ${token}`;
      return instance(original);
    } catch (refreshError) {
      // Session vraiment terminée (cookie expiré ou révoqué) : on nettoie et on renvoie au login.
      if (axios.isAxiosError(refreshError) && refreshError.response?.status === 401) {
        useAuthStore.getState().clearSession();
        if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
          window.location.assign("/login?expired=1");
        }
      }
      // Réseau coupé pendant le refresh : on garde la session, l'erreur réseau remonte.
      return Promise.reject(error);
    }
  },
);

export const apiClient = {
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return (await instance.get<T>(url, config)).data;
  },
  async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return (await instance.post<T>(url, data, config)).data;
  },
  async put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return (await instance.put<T>(url, data, config)).data;
  },
  async patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return (await instance.patch<T>(url, data, config)).data;
  },
  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return (await instance.delete<T>(url, config)).data;
  },
  getInstance(): AxiosInstance {
    return instance;
  },
};
