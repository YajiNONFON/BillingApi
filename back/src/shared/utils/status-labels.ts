/** Libellés français des statuts, utilisés dans les messages d'erreur. */
export const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Brouillon",
  SENT: "Envoyé",
  ACCEPTED: "Accepté",
  REJECTED: "Refusé",
  EXPIRED: "Expiré",
  CANCELLED: "Annulé",
  SIGNED: "Signé",
  PARTIALLY_PAID: "Partiellement payée",
  PAID: "Payée",
  OVERDUE: "En retard",
};

export const statusLabel = (status: string): string =>
  STATUS_LABELS[status] ?? status;
