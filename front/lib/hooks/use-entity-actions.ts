"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api/errors";

/** Changement de statut (envoyer, accepter, annuler…) avec rafraîchissement de la liste. */
export function useStatusChange<S extends string>(
  key: string,
  update: (id: string, status: S) => Promise<unknown>,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: S }) => update(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [key] });
      toast.success("Statut mis à jour");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

/** Suppression avec confirmation gérée par la page ; toast de succès / d'erreur. */
export function useDeletion(key: string, remove: (id: string) => Promise<unknown>, successMessage: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [key] });
      toast.success(successMessage);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
