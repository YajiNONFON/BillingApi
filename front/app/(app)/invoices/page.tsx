"use client";

import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Ban, Banknote, Download, Eye, Hourglass, Pencil, ReceiptText, Send, Trash2, Wallet } from "lucide-react";
import { ResourceList, RowMenu, type RowAction } from "@/components/app/resource-list";
import { Avatar } from "@/components/layout/user-menu";
import { StatTiles } from "@/components/app/kit";
import { useAllInvoices } from "@/lib/hooks/use-all";
import { mainCurrency } from "@/lib/dashboard-metrics";
import { StatusBadge } from "@/components/app/status-badge";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { InvoiceDialog } from "@/components/dialogs/invoice-dialog";
import { PaymentDialog } from "@/components/dialogs/payment-dialog";
import { invoicesService } from "@/lib/api/services/invoices.service";
import { useList } from "@/lib/hooks/use-list";
import { useDebounced } from "@/lib/hooks/use-debounced";
import { useDeletion, useStatusChange } from "@/lib/hooks/use-entity-actions";
import { useOpenOnNewParam } from "@/lib/hooks/use-new-param";
import { downloadPdf } from "@/lib/download";
import { INVOICE_STATUS } from "@/lib/labels";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import type { Invoice, InvoiceStatus } from "@/lib/types";

const LIMIT = 10;
const FILTERS = Object.entries(INVOICE_STATUS).map(([value, m]) => ({ value, label: m.label }));
const PAYABLE: InvoiceStatus[] = ["SENT", "PARTIALLY_PAID", "OVERDUE"];

function InvoiceTiles() {
  const all = useAllInvoices();
  const inv = all.data ?? [];
  const cur = mainCurrency(inv)[0] ?? "XOF";
  const mine = inv.filter((i) => i.currency === cur && i.status !== "DRAFT" && i.status !== "CANCELLED");
  const sum = (f: (i: Invoice) => number) => mine.reduce((t, i) => t + (Number(f(i)) || 0), 0);
  const late = mine.filter((i) => i.status === "OVERDUE");
  const open = mine.filter((i) => ["SENT", "PARTIALLY_PAID", "OVERDUE"].includes(i.status));
  return (
    <StatTiles tiles={[
      { label: "Facturé", value: formatCurrency(sum((i) => i.total), cur), hint: `${mine.length} facture${mine.length > 1 ? "s" : ""}`, icon: ReceiptText, tone: "blue" },
      { label: "Encaissé", value: formatCurrency(sum((i) => i.amountPaid), cur), icon: Wallet, tone: "primary" },
      { label: "Reste à percevoir", value: formatCurrency(open.reduce((t, i) => t + (Number(i.amountDue) || 0), 0), cur), hint: `${open.length} en cours`, icon: Hourglass, tone: "orange" },
      { label: "En retard", value: formatCurrency(late.reduce((t, i) => t + (Number(i.amountDue) || 0), 0), cur), hint: `${late.length} facture${late.length > 1 ? "s" : ""}`, icon: AlertTriangle, tone: "red" },
    ]} />
  );
}

function InvoicesContent() {
  const router = useRouter();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState<Invoice | undefined>();
  const [toDelete, setToDelete] = useState<Invoice | null>(null);
  const [payFor, setPayFor] = useState<Invoice | null>(null);

  const debounced = useDebounced(search);
  const list = useList("invoices", { page, limit: LIMIT, search: debounced || undefined, status: status || undefined }, invoicesService.getInvoices);
  const change = useStatusChange<InvoiceStatus>("invoices", invoicesService.updateStatus);
  const remove = useDeletion("invoices", invoicesService.deleteInvoice, "Facture supprimée");

  const openNew = () => { setSelected(undefined); setDialogOpen(true); };
  useOpenOnNewParam(openNew);

  const actionsFor = (inv: Invoice): RowAction[] => [
    { label: "Voir le détail", icon: Eye, onClick: () => router.push(`/invoices/${inv.id}`) },
    { label: "Enregistrer un paiement", icon: Banknote, hidden: !PAYABLE.includes(inv.status), onClick: () => setPayFor(inv) },
    { label: "Modifier", icon: Pencil, hidden: inv.status !== "DRAFT", onClick: () => { setSelected(inv); setDialogOpen(true); } },
    { label: "Télécharger le PDF", icon: Download, onClick: () => downloadPdf(() => invoicesService.downloadInvoicePDF(inv.id), inv.invoiceNumber) },
    { label: "Marquer comme envoyée", icon: Send, hidden: inv.status !== "DRAFT", separatorBefore: true, onClick: () => change.mutate({ id: inv.id, status: "SENT" }) },
    { label: "Annuler la facture", icon: Ban, danger: true, hidden: !["DRAFT", "SENT", "PARTIALLY_PAID", "OVERDUE"].includes(inv.status), separatorBefore: true, onClick: () => change.mutate({ id: inv.id, status: "CANCELLED" }) },
    { label: "Supprimer", icon: Trash2, danger: true, hidden: !["DRAFT", "CANCELLED"].includes(inv.status), onClick: () => setToDelete(inv) },
  ];

  return (
    <>
      <ResourceList<Invoice>
        title="Factures"
        description="Suivez ce qui est facturé, encaissé et en retard."
        newLabel="Nouvelle facture"
        onNew={openNew}
        {...list}
        page={page} limit={LIMIT} onPage={setPage}
        search={search} onSearch={(v) => { setSearch(v); setPage(1); }}
        searchPlaceholder="Numéro, objet ou client…"
        filters={FILTERS} filter={status} onFilter={(v) => { setStatus(v); setPage(1); }}
        empty={{ icon: ReceiptText, title: "Aucune facture", description: "Créez votre première facture pour commencer à être payé." }}
        getKey={(i) => i.id}
        renderItem={() => null}
        header={<InvoiceTiles />}
        renderList={(items) => (
          <div className="surface overflow-hidden">
            <div className="hidden grid-cols-[minmax(0,2.2fr)_8rem_minmax(0,1.3fr)_11rem_2.5rem] gap-4 border-b bg-muted/40 px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-muted-foreground md:grid">
              <span>Facture</span><span>Échéance</span><span>Paiement</span><span className="text-right">Montant</span><span />
            </div>
            <ul className="divide-y">
              {items.map((inv) => {
                const pctPaid = inv.total > 0 ? Math.min(100, Math.round((inv.amountPaid / inv.total) * 100)) : 0;
                const late = inv.status === "OVERDUE";
                return (
                  <li
                    key={inv.id}
                    onClick={() => router.push(`/invoices/${inv.id}`)}
                    className="cursor-pointer px-4 py-3.5 transition-colors hover:bg-muted/50 md:grid md:grid-cols-[minmax(0,2.2fr)_8rem_minmax(0,1.3fr)_11rem_2.5rem] md:items-center md:gap-4 md:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar name={inv.client?.name ?? "?"} className="size-10 text-sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{inv.invoiceNumber}{inv.subject && <span className="font-normal text-muted-foreground"> · {inv.subject}</span>}</p>
                        <p className="truncate text-sm text-muted-foreground">{inv.client?.name}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1 md:hidden">
                        <span className="font-semibold tabular">{formatCurrency(inv.total, inv.currency)}</span>
                        <StatusBadge meta={INVOICE_STATUS[inv.status]} />
                      </div>
                      <div className="md:hidden" onClick={(e) => e.stopPropagation()}><RowMenu actions={actionsFor(inv)} /></div>
                    </div>
                    <p className={cn("hidden text-sm md:block", late ? "font-medium text-destructive" : "text-muted-foreground")}>
                      {inv.dueDate ? formatDate(inv.dueDate) : "—"}
                    </p>
                    <div className="mt-3 md:mt-0">
                      <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pctPaid} aria-valuemin={0} aria-valuemax={100} aria-label="Part payée">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${pctPaid}%` }} />
                      </div>
                      <p className="mt-1 flex justify-between text-xs text-muted-foreground tabular">
                        <span>{pctPaid} % payé</span>
                        {inv.amountDue > 0 && <span>reste {formatCurrency(inv.amountDue, inv.currency)}</span>}
                      </p>
                    </div>
                    <div className="hidden flex-col items-end gap-1 md:flex">
                      <span className="font-semibold tabular">{formatCurrency(inv.total, inv.currency)}</span>
                      <StatusBadge meta={INVOICE_STATUS[inv.status]} />
                    </div>
                    <div className="hidden justify-end md:flex" onClick={(e) => e.stopPropagation()}><RowMenu actions={actionsFor(inv)} /></div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      />
      <InvoiceDialog open={dialogOpen} onOpenChange={setDialogOpen} invoice={selected} />
      {payFor && (
        <PaymentDialog
          open
          onOpenChange={(o) => !o && setPayFor(null)}
          invoiceId={payFor.id}
          onSuccess={() => qc.invalidateQueries({ queryKey: ["invoices"] })}
        />
      )}
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Supprimer cette facture ?"
        description={`La facture ${toDelete?.invoiceNumber ?? ""} sera supprimée définitivement.`}
        confirmText="Supprimer"
        isDangerous
        isLoading={remove.isPending}
        onConfirm={async () => { if (toDelete) { await remove.mutateAsync(toDelete.id).catch(() => {}); setToDelete(null); } }}
      />
    </>
  );
}

export default function InvoicesPage() {
  return <Suspense><InvoicesContent /></Suspense>;
}
