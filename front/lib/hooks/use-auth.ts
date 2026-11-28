"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/stores/auth.store";
import { authService } from "@/lib/api/services/auth.service";
import { clearPersistedQueries } from "@/lib/pwa/query-persist";
import type { LoginRequest, RegisterRequest, User } from "@/lib/types";

/**
 * API d'authentification pour les composants.
 * Les erreurs sont REMONTÉES à l'appelant (qui affiche getErrorMessage(error)) :
 * aucune erreur n'est avalée ni stockée globalement.
 */
export function useAuth() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const status = useAuthStore((s) => s.status);
  const offline = useAuthStore((s) => s.offline);

  // Un nouveau compte ne doit JAMAIS voir les données en cache du précédent.
  const resetCache = useCallback(async () => {
    queryClient.clear();
    await clearPersistedQueries();
  }, [queryClient]);

  const login = useCallback(
    async (data: LoginRequest) => {
      const response = await authService.login(data);
      await resetCache();
      useAuthStore.getState().setSession(response.user, response.accessToken);
      return response;
    },
    [resetCache],
  );

  const register = useCallback(
    async (data: RegisterRequest) => {
      const response = await authService.register(data);
      await resetCache();
      useAuthStore.getState().setSession(response.user, response.accessToken);
      return response;
    },
    [resetCache],
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Même si le serveur est injoignable, on termine la session localement.
    }
    useAuthStore.getState().clearSession();
    queryClient.clear();
    await clearPersistedQueries();
  }, [queryClient]);

  const updateProfile = useCallback(async (data: Partial<User>) => {
    const updated = await authService.updateProfile(data);
    useAuthStore.getState().setUser(updated);
    return updated;
  }, []);

  return {
    user,
    status,
    offline,
    isAuthenticated: status === "authenticated",
    isLoading: status === "loading",
    isAdmin: user?.role === "ADMIN",
    login,
    register,
    logout,
    updateProfile,
  };
}
