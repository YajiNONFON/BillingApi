/// <reference lib="webworker" />

import { Serwist, NetworkFirst, StaleWhileRevalidate, CacheFirst, ExpirationPlugin } from "serwist";
import type { PrecacheEntry, SerwistGlobalConfig, RuntimeCaching } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

/**
 * Stratégie hors ligne :
 *  - coquille de l'app + JS/CSS/polices : mises en cache à l'installation (precache) ;
 *  - pages (navigation) : réseau d'abord, repli sur le cache, puis page /offline ;
 *  - images / polices : cache d'abord ;
 *  - API : JAMAIS mise en cache ici (données privées, jetons). Les lectures récentes
 *    sont conservées côté client par React Query (IndexedDB, voir lib/pwa/query-persist.ts).
 */
const runtimeCaching: RuntimeCaching[] = [
  {
    matcher: ({ request, sameOrigin }) => sameOrigin && request.mode === "navigate",
    handler: new NetworkFirst({
      cacheName: "pages",
      networkTimeoutSeconds: 4,
      plugins: [new ExpirationPlugin({ maxEntries: 40, maxAgeSeconds: 7 * 24 * 3600 })],
    }),
  },
  {
    matcher: ({ request, sameOrigin }) =>
      sameOrigin && ["style", "script", "worker"].includes(request.destination),
    handler: new StaleWhileRevalidate({ cacheName: "static-assets" }),
  },
  {
    matcher: ({ request, sameOrigin }) =>
      sameOrigin && ["image", "font"].includes(request.destination),
    handler: new CacheFirst({
      cacheName: "images-fonts",
      plugins: [new ExpirationPlugin({ maxEntries: 80, maxAgeSeconds: 30 * 24 * 3600 })],
    }),
  },
];

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching,
  fallbacks: {
    entries: [
      {
        url: "/offline",
        matcher: ({ request }) => request.destination === "document",
      },
    ],
  },
});

serwist.addEventListeners();
