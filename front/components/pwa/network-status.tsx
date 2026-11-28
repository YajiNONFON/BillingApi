"use client";

import { useEffect, useRef } from "react";
import { WifiOff } from "lucide-react";
import { toast } from "sonner";
import { useOnline } from "@/lib/hooks/use-online";

/** Bandeau fin « hors ligne » + toast au retour de la connexion. */
export function NetworkStatus() {
  const online = useOnline();
  const wasOffline = useRef(false);

  useEffect(() => {
    if (!online) {
      wasOffline.current = true;
    } else if (wasOffline.current) {
      wasOffline.current = false;
      toast.success("Connexion rétablie");
    }
  }, [online]);

  if (online) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-[60] flex items-center justify-center gap-2 bg-amber-500 px-3 pb-1.5 pt-safe text-xs font-medium text-black"
      style={{ paddingTop: "max(env(safe-area-inset-top), 0.375rem)" }}
    >
      <WifiOff className="size-3.5" aria-hidden />
      Hors ligne — vous consultez les dernières données enregistrées (lecture seule).
    </div>
  );
}
