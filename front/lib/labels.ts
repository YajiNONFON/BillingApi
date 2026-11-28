/** Libellés français et couleurs des statuts — source unique pour toute l'interface. */
export type Tone = "neutral" | "info" | "success" | "warning" | "danger" | "petrol";

export interface StatusMeta {
  label: string;
  tone: Tone;
}

export const QUOTE_STATUS: Record<string, StatusMeta> = {
  DRAFT: { label: "Brouillon", tone: "neutral" },
  SENT: { label: "Envoyé", tone: "info" },
  ACCEPTED: { label: "Accepté", tone: "success" },
  REJECTED: { label: "Refusé", tone: "danger" },
  EXPIRED: { label: "Expiré", tone: "warning" },
  CANCELLED: { label: "Annulé", tone: "neutral" },
};

export const CONTRACT_STATUS: Record<string, StatusMeta> = {
  DRAFT: { label: "Brouillon", tone: "neutral" },
  SENT: { label: "Envoyé", tone: "info" },
  SIGNED: { label: "Signé", tone: "success" },
  CANCELLED: { label: "Annulé", tone: "neutral" },
};

export const INVOICE_STATUS: Record<string, StatusMeta> = {
  DRAFT: { label: "Brouillon", tone: "neutral" },
  SENT: { label: "Envoyée", tone: "info" },
  PARTIALLY_PAID: { label: "Partiellement payée", tone: "petrol" },
  PAID: { label: "Payée", tone: "success" },
  OVERDUE: { label: "En retard", tone: "danger" },
  CANCELLED: { label: "Annulée", tone: "neutral" },
};

export const PAYMENT_METHOD: Record<string, string> = {
  BANK_TRANSFER: "Virement bancaire",
  MOBILE_MONEY: "Mobile Money",
  CARD: "Carte bancaire",
  CHECK: "Chèque",
  CASH: "Espèces",
  OTHER: "Autre",
};

export const PAYMENT_TYPE: Record<string, string> = {
  DEPOSIT: "Acompte",
  PAYMENT: "Paiement",
};

/** Objets d'une action, avec l'article qui convient (« un devis », « une facture »…). */
const AUDIT_OBJECT: Record<string, { one: string; of: string }> = {
  USER: { one: "votre compte", of: "votre compte" },
  CLIENT: { one: "un client", of: "d’un client" },
  QUOTE: { one: "un devis", of: "d’un devis" },
  CONTRACT: { one: "un contrat", of: "d’un contrat" },
  INVOICE: { one: "une facture", of: "d’une facture" },
  PAYMENT: { one: "un paiement", of: "d’un paiement" },
  RECEIPT: { one: "un reçu", of: "d’un reçu" },
};

/** Phrase complète et grammaticalement correcte : « Vous avez créé un devis ». */
export function auditSentence(action: string, entity: string): { verb: string; object: string } {
  const o = AUDIT_OBJECT[entity] ?? { one: "un élément", of: "d’un élément" };
  switch (action) {
    case "CREATED":
      return entity === "USER"
        ? { verb: "Vous avez créé", object: "votre compte" }
        : { verb: "Vous avez créé", object: o.one };
    case "UPDATED": return { verb: "Vous avez modifié", object: o.one };
    case "STATUS_CHANGED": return { verb: "Vous avez changé le statut", object: o.of };
    case "PDF_GENERATED": return { verb: "Vous avez généré le PDF", object: o.of };
    case "SENT": return { verb: "Vous avez envoyé", object: o.one };
    case "SIGNED": return { verb: "Vous avez signé", object: o.one };
    case "DELETED": return { verb: "Vous avez supprimé", object: o.one };
    default: return { verb: "Vous avez agi sur", object: o.one };
  }
}
