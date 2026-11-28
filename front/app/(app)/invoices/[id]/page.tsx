"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Banknote, Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/app/status-badge";
import { EmptyState, ErrorState } from "@/components/app/states";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PaymentDialog } from "@/components/dialogs/payment-dialog";
import { invoicesService } from "@/lib/api/services/invoices.service";
import { paymentsService } from "@/lib/api/services/payments.service";
import { getErrorMessage } from "@/lib/api/errors";
import { useOnline } from "@/lib/hooks/use-online";
import { downloadPdf } from "@/lib/download";
import { INVOICE_STATUS, PAYMENT_METHOD, PAYMENT_TYPE } from "@/lib/labels";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { InvoiceStatus, Payment } from "@/lib/types";

const PAYABLE: InvoiceStatus[] = ["SENT", "PARTIALLY_PAID", "OVERDUE"];

function Row({ label, value, strong }: { label: string; value: React.ReactNode; strong?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-4 py-1.5 text-sm ${strong ? "border-t pt-3 font-semibold" : ""}`}>
      <span className={strong ? "" : "text-muted-foreground"}>{label}</span>
      <span className="tabular">{value}</span>
    </div>
  );
}

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const online = useOnline();
  const [payOpen, setPayOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Payment | null>(null);

  const invoiceQ = useQuery({ queryKey: ["invoices", id], queryFn: () => invoicesService.getInvoiceById(id) });
  const paymentsQ = useQuery({ queryKey: ["invoices", id, "payments"], queryFn: () => paymentsService.getPaymentsByInvoice(id, { limit: 50 }) });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["invoices"] });
    qc.invalidateQueries({ queryKey: ["stats"] });
    qc.invalidateQueries({ queryKey: ["receipts"] });
  };

  const removePayment = useMutation({
    mutationFn: (paymentId: string) => paymentsService.deletePayment(id, paymentId),
    onSuccess: () => { refresh(); toast.success("Paiement supprimé"); setToDelete(null); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const invoice = invoiceQ.data;
  if (invoiceQ.isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-1/2" /><Skeleton className="h-40 rounded-2xl" /><Skeleton className="h-64 rounded-2xl" /></div>;
  if (invoiceQ.isError || !invoice) return <ErrorState message={getErrorMessage(invoiceQ.error)} onRetry={() => invoiceQ.refetch()} />;

  const paid = Math.min(100, invoice.total > 0 ? Math.round((invoice.amountPaid / invoice.total) * 100) : 0);
  const payments = paymentsQ.data?.data ?? [];
  const canPay = PAYABLE.includes(invoice.status);

  return (
    <>
      <Link href="/invoices" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden /> Factures
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-semibold sm:text-3xl">{invoice.invoiceNumber}</h1>
            <StatusBadge meta={INVOICE_STATUS[invoice.status]} />
          </div>
          <p className="mt-1 text-muted-foreground">{invoice.client.name}{invoice.subject && ` · ${invoice.subject}`}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => downloadPdf(() => invoicesService.downloadInvoicePDF(id), invoice.invoiceNumber)} disabled={!online}>
            <Download className="size-4" aria-hidden /> <span className="hidden sm:inline">PDF</span>
          </Button>
          {canPay && (
            <Button onClick={() => setPayOpen(true)} disabled={!online}><Banknote className="size-4" aria-hidden /> Enregistrer un paiement</Button>
          )}
        </div>
      </div>

      <section className="mb-6 surface p-4 sm:p-6" aria-label="Résumé du paiement">
        <div className="grid grid-cols-3 gap-4 text-center sm:text-left">
          <div><p className="text-xs uppercase tracking-wide text-muted-foreground">Total</p><p className="font-display text-lg font-semibold tabular sm:text-2xl">{formatCurrency(invoice.total, invoice.currency)}</p></div>
          <div><p className="text-xs uppercase tracking-wide text-muted-foreground">Payé</p><p className="font-display text-lg font-semibold tabular text-success sm:text-2xl">{formatCurrency(invoice.amountPaid, invoice.currency)}</p></div>
          <div><p className="text-xs uppercase tracking-wide text-muted-foreground">Reste</p><p className="font-display text-lg font-semibold tabular sm:text-2xl">{formatCurrency(invoice.amountDue, invoice.currency)}</p></div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={paid} aria-valuemin={0} aria-valuemax={100} aria-label="Part payée">
          <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${paid}%` }} />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Émise le {formatDate(invoice.issueDate)}{invoice.dueDate && ` · échéance le ${formatDate(invoice.dueDate)}`}
          {invoice.depositAmount > 0 && ` · acompte ${formatCurrency(invoice.depositAmount, invoice.currency)} (${invoice.depositStatus === "PAID" ? "reçu" : "en attente"})`}
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="surface p-4 sm:p-6" aria-labelledby="h-lines">
            <h2 id="h-lines" className="mb-4 font-display text-lg font-semibold">Prestations</h2>
            <ul className="divide-y">
              {invoice.lineItems.map((l) => (
                <li key={l.id} className="flex items-start justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="font-medium">{l.description}</p>
                    <p className="text-sm text-muted-foreground tabular">{l.quantity}{l.unit ? ` ${l.unit}` : ""} × {formatCurrency(l.unitPrice, invoice.currency)}</p>
                  </div>
                  <p className="shrink-0 font-medium tabular">{formatCurrency(l.total, invoice.currency)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t pt-3">
              <Row label="Sous-total" value={formatCurrency(invoice.subtotal, invoice.currency)} />
              {invoice.discountAmount > 0 && <Row label="Remise" value={`− ${formatCurrency(invoice.discountAmount, invoice.currency)}`} />}
              {(invoice.taxAmount ?? 0) > 0 && <Row label={`${invoice.taxLabel || "Taxe"}${invoice.taxRate ? ` (${invoice.taxRate} %)` : ""}`} value={formatCurrency(invoice.taxAmount ?? 0, invoice.currency)} />}
              <Row label="Total" value={formatCurrency(invoice.total, invoice.currency)} strong />
            </div>
            {invoice.notes && <p className="mt-4 whitespace-pre-line rounded-lg bg-muted p-3 text-sm text-muted-foreground">{invoice.notes}</p>}
          </section>
        </div>

        <section className="h-fit surface p-4 sm:p-6" aria-labelledby="h-pay">
          <h2 id="h-pay" className="mb-4 font-display text-lg font-semibold">Paiements</h2>
          {paymentsQ.isLoading ? <Skeleton className="h-20" /> : payments.length === 0 ? (
            <EmptyState icon={Banknote} title="Aucun paiement" description={canPay ? "Enregistrez un paiement dès que votre client règle." : "Les paiements apparaîtront ici."} />
          ) : (
            <ul className="divide-y">
              {payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-medium tabular">{formatCurrency(p.amount, p.currency)}</p>
                    <p className="text-xs text-muted-foreground">
                      {PAYMENT_TYPE[p.type]} · {formatDate(p.paidAt)}{p.method && ` · ${PAYMENT_METHOD[p.method]}`}
                    </p>
                    {p.reference && <p className="truncate text-xs text-muted-foreground">Réf. {p.reference}</p>}
                  </div>
                  <Button variant="ghost" size="icon" aria-label="Supprimer ce paiement" onClick={() => setToDelete(p)} disabled={!online}>
                    <Trash2 className="size-4 text-muted-foreground" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {(invoice.contract || invoice.quote) && (
            <div className="mt-5 border-t pt-4 text-sm text-muted-foreground">
              {invoice.quote && <p>Devis lié : <span className="font-medium text-foreground">{invoice.quote.quoteNumber}</span></p>}
              {invoice.contract && <p>Contrat lié : <span className="font-medium text-foreground">{invoice.contract.contractNumber}</span></p>}
            </div>
          )}
        </section>
      </div>

      {payOpen && <PaymentDialog open onOpenChange={setPayOpen} invoiceId={id} onSuccess={refresh} />}
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Supprimer ce paiement ?"
        description="Le montant sera retiré de cette facture."
        confirmText="Supprimer"
        isDangerous
        isLoading={removePayment.isPending}
        onConfirm={() => { if (toDelete) removePayment.mutate(toDelete.id); }}
      />
    </>
  );
}
