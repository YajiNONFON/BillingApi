"use client";

import { del, get, set } from "idb-keyval";
import type { PersistedClient, Persister } from "@tanstack/react-query-persist-client";

/**
 * Conserve le cache des requêtes (clients, factures…) dans IndexedDB : après un premier
 * chargement, on peut rouvrir l'app et consulter ses données SANS connexion.
 * Le cache est effacé à la déconnexion (données privées sur un appareil partagé).
 */
const KEY = "eya-query-cache";

export const idbPersister: Persister = {
  persistClient: async (client: PersistedClient) => {
    await set(KEY, client);
  },
  restoreClient: async () => (await get<PersistedClient>(KEY)) ?? undefined,
  removeClient: async () => {
    await del(KEY);
  },
};

export async function clearPersistedQueries(): Promise<void> {
  try {
    await del(KEY);
  } catch {
    /* IndexedDB indisponible (navigation privée) : rien à effacer */
  }
}
