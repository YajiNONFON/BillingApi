"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { User } from "@/lib/types";

/**
 * - accessToken : en MÉMOIRE uniquement (jamais écrit dans localStorage).
 * - user        : conservé en localStorage pour afficher l'app instantanément
 *                 et hors ligne ; il ne donne AUCUN accès sans cookie de session valide.
 * - status      : "loading" tant que la session n'est pas vérifiée (évite les redirections
 *                 intempestives vers /login au rechargement).
 */
export type AuthStatus = "loading" | "authenticated" | "anonymous";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  status: AuthStatus;
  /** true quand on affiche des données en cache sans avoir pu joindre le serveur */
  offline: boolean;

  setUser: (user: User | null) => void;
  setToken: (accessToken: string | null) => void;
  setSession: (user: User, accessToken: string) => void;
  setStatus: (status: AuthStatus, offline?: boolean) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      status: "loading",
      offline: false,

      setUser: (user) => set({ user }),
      setToken: (accessToken) => set({ accessToken }),
      setSession: (user, accessToken) =>
        set({ user, accessToken, status: "authenticated", offline: false }),
      setStatus: (status, offline = false) => set({ status, offline }),
      clearSession: () =>
        set({ user: null, accessToken: null, status: "anonymous", offline: false }),
    }),
    {
      name: "eya-session",
      storage: createJSONStorage(() =>
        typeof window === "undefined"
          ? { getItem: () => null, setItem: () => {}, removeItem: () => {} }
          : localStorage,
      ),
      partialize: (state) => ({ user: state.user }),
    },
  ),
);

export const selectIsAdmin = (state: AuthState) => state.user?.role === "ADMIN";
