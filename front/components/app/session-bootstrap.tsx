"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/stores/auth.store";
import { refreshAccessToken } from "@/lib/api/client";
import { authService } from "@/lib/api/services/auth.service";
import { isUnauthorized } from "@/lib/api/errors";

/**
 * Au chargement : vérifie la session grâce au cookie de refresh.
 *  - Aucun utilisateur en cache → on attend la réponse (écran de chargement).
 *  - Utilisateur en cache → l'app s'affiche tout de suite, la vérification se fait en arrière-plan
 *    (le serveur gratuit peut mettre du temps à se réveiller ; on ne bloque pas l'utilisateur).
 *  - Serveur injoignable → on reste connecté en mode hors ligne (lecture du cache).
 *  - 401 → session terminée, retour au login.
 */
export function SessionBootstrap() {
  useEffect(() => {
    const store = useAuthStore.getState();
    const cachedUser = store.user;
    if (cachedUser) store.setStatus("authenticated");

    let cancelled = false;
    (async () => {
      try {
        const token = await refreshAccessToken();
        const user = await authService.getProfile();
        if (!cancelled) useAuthStore.getState().setSession(user, token);
      } catch (error) {
        if (cancelled) return;
        const state = useAuthStore.getState();
        if (isUnauthorized(error)) state.clearSession();
        else if (state.user) state.setStatus("authenticated", true);
        else state.setStatus("anonymous");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
