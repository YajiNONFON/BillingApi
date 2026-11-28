import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api/errors";

/**
 * Télécharge un PDF. Sur iPhone installé (mode standalone), l'attribut `download`
 * est ignoré : on ouvre alors le PDF dans un onglet, où l'utilisateur peut le partager/enregistrer.
 */
export async function downloadPdf(fetchBlob: () => Promise<Blob>, filename: string) {
  const id = toast.loading("Génération du PDF…");
  try {
    const blob = await fetchBlob();
    const url = URL.createObjectURL(new Blob([blob], { type: "application/pdf" }));
    const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
    if (isIOS) {
      window.open(url, "_blank");
    } else {
      const a = document.createElement("a");
      a.href = url;
      a.download = `${filename}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    toast.success("PDF prêt", { id });
  } catch (error) {
    toast.error(getErrorMessage(error, "Impossible de générer le PDF."), { id });
  }
}
