import axios from "axios";

/**
 * Transforme n'importe quelle erreur en message lisible (français) pour l'utilisateur.
 * Le back renvoie toujours `{ message }` ; on gère aussi réseau coupé, délai dépassé, 429, 5xx.
 */
export function getErrorMessage(error: unknown, fallback = "Une erreur est survenue. Réessayez."): string {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return "Vous êtes hors ligne. Reconnectez-vous à Internet puis réessayez.";
  }

  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return "Le serveur met trop de temps à répondre. Réessayez dans un instant.";
    }
    if (!error.response) {
      return "Impossible de joindre le serveur. Vérifiez votre connexion puis réessayez.";
    }
    const { status, data } = error.response;
    const apiMessage =
      data && typeof data === "object" && typeof (data as { message?: unknown }).message === "string"
        ? (data as { message: string }).message
        : null;

    if (apiMessage) return apiMessage;
    if (status === 429) return "Trop de tentatives. Patientez quelques minutes.";
    if (status === 401) return "Session expirée. Veuillez vous reconnecter.";
    if (status === 403) return "Vous n’avez pas l’autorisation d’effectuer cette action.";
    if (status === 404) return "Élément introuvable.";
    if (status >= 500) return "Le serveur rencontre un problème. Réessayez dans un instant.";
    return fallback;
  }

  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

/** Champs en erreur renvoyés par la validation du back : { email: ["…"] } */
export function getFieldErrors(error: unknown): Record<string, string> {
  if (!axios.isAxiosError(error)) return {};
  const errors = (error.response?.data as { errors?: Record<string, string[]> } | undefined)?.errors;
  if (!errors) return {};
  return Object.fromEntries(
    Object.entries(errors)
      .filter(([, messages]) => messages?.length)
      .map(([field, messages]) => [field, messages[0]]),
  );
}

export const isNetworkError = (error: unknown): boolean =>
  axios.isAxiosError(error) && !error.response;

export const isUnauthorized = (error: unknown): boolean =>
  axios.isAxiosError(error) && error.response?.status === 401;
