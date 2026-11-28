"use client";

import { useState } from "react";
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { idbPersister } from "@/lib/pwa/query-persist";
import { SessionBootstrap } from "@/components/app/session-bootstrap";
import { NetworkStatus } from "@/components/pwa/network-status";
import { isUnauthorized } from "@/lib/api/errors";

const DAY = 24 * 60 * 60 * 1000;
// À incrémenter si la forme des données change : invalide les anciens caches hors ligne.
const CACHE_BUSTER = "v2";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            gcTime: 7 * DAY, // doit être ≥ maxAge de la persistance
            retry: (count, error) => !isUnauthorized(error) && count < 1,
            refetchOnWindowFocus: false,
            networkMode: "offlineFirst", // sert le cache sans attendre le réseau
          },
          mutations: { networkMode: "online" }, // les écritures exigent une connexion
        },
      }),
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={{
          persister: idbPersister,
          maxAge: 7 * DAY,
          buster: CACHE_BUSTER,
          dehydrateOptions: {
            // On ne persiste que les lectures réussies, hors espace admin.
            shouldDehydrateQuery: (query) =>
              query.state.status === "success" && query.queryKey[0] !== "admin",
          },
        }}
      >
        <SessionBootstrap />
        <NetworkStatus />
        {children}
        <Toaster position="top-center" richColors closeButton />
      </PersistQueryClientProvider>
    </ThemeProvider>
  );
}
