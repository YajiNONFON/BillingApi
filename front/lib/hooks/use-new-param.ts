"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

/** Ouvre un dialogue de création quand l'URL contient ?new=1 (raccourcis PWA, bouton « + » mobile). */
export function useOpenOnNewParam(open: () => void) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const wantsNew = params.get("new") === "1";

  useEffect(() => {
    if (wantsNew) {
      open();
      router.replace(pathname); // évite de rouvrir au rechargement
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsNew]);
}
