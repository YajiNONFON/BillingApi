"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck, CreditCard, Hourglass, Wallet } from "lucide-react";
import { ResourceList } from "@/components/app/resource-list";
import { SolidIcon, StatTiles, groupBy } from "@/components/app/kit";
import { useAllInvoices } from "@/lib/hooks/use-all";
import { mainCurrency } from "@/lib/dashboard-metrics";
import { StatusBadge } from "@/components/app/status-badge";
import { invoicesService } from "@/lib/api/services/invoices.service";
import { useList } from "@/lib/hooks/use-list";
import { useDebounced } from "@/lib/hooks/use-debounced";
import { INVOICE_STATUS } from "@/lib/labels";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Invoice } from "@/lib/types";

const LIMIT = 10;
const monthLabel = (d: string) => new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date(d));

function PaymentTiles() {
  const all = useAllInvoices();
  const inv = all.data ?? [];
  const cur = mainCurrency(inv)[0] ?? "XOF";
  const paid = inv.filter((i) => i.currency === cur && (i.status === "PAID" || i.status === "PARTIALLY_PAID"));
  const now = new Date();
  const thisMonth = paid.filter((i) => { const d = new Date(i.paidAt ?? i.updatedAt); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); });
  const sum = (l: Invoice[]) => l.reduce((t, i) => t + (Number(i.amountPaid) || 0), 0);
  const partial = paid.filter((i) => i.status === "PARTIALLY_PAID");
  return (
    <StatTiles tiles={[
      { label: "Encaissé au total", value: formatCurrency(sum(paid), cur), icon: Wallet, tone: "primary" },
      { label: "Ce mois-ci", value: formatCurrency(sum(thisMonth), cur), hint: `${thisMonth.length} facture${thisMonth.length > 1 ? "s" : ""}`, icon: CheckCheck, tone: "blue" },
      { label: "Partiels", value: String(partial.length), hint: "facture(s) à compléter", icon: Hourglass, tone: "orange" },
      { label: "Factures soldées", value: String(paid.length - partial.length), icon: CreditCard, tone: "purple" },
    ]} />
  );
}

/** Vue d'encaissement : factures soldées ou partiellement payées. */
export default function PaymentsPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("PAID");
  const debounced = useDebounced(search);
  const list = useList(
    "invoices",
    { view: "payments", page, limit: LIMIT, search: debounced || undefined, status: status || undefined },
    invoicesService.getInvoices,
  );

  return (
    <ResourceList<Invoice>
      title="Paiements"
      description="Ce que vos clients ont déjà réglé. Ouvrez une facture pour voir ou ajouter des paiements."
      {...list}
      page={page} limit={LIMIT} onPage={setPage}
      search={search} onSearch={(v) => { setSearch(v); setPage(1); }}
      searchPlaceholder="Numéro de facture ou client…"
      filters={[
        { value: "PAID", label: "Soldées" },
        { value: "PARTIALLY_PAID", label: "Partiellement payées" },
      ]}
      hideAllFilter
      filter={status} onFilter={(v) => { setStatus(v); setPage(1); }}
      empty={{ icon: CreditCard, title: "Aucun paiement enregistré", description: "Les paiements apparaissent ici dès que vous en enregistrez un sur une facture envoyée." }}
      getKey={(i) => i.id}
      renderItem={() => null}
      header={<PaymentTiles />}
      renderList={(items) => {
        const groups = groupBy(items, (i) => monthLabel(i.paidAt ?? i.updatedAt));
        return (
          <div className="space-y-7">
            {groups.map((g) => (
              <section key={g.key}>
                <header className="mb-3 flex items-baseline justify-between gap-3">
                  <h2 className="font-display text-base font-semibold first-letter:uppercase">{g.key}</h2>
                  <p className="text-sm text-muted-foreground tabular">
                    {formatCurrency(g.items.reduce((t, i) => t + (Number(i.amountPaid) || 0), 0), g.items[0]?.currency)}
                  </p>
                </header>
                <ol className="relative space-y-3 before:absolute before:bottom-4 before:left-[1.35rem] before:top-4 before:w-px before:bg-border">
                  {g.items.map((inv) => (
                    <li key={inv.id} className="relative flex gap-4">
                      <SolidIcon icon={inv.status === "PAID" ? CheckCheck : CreditCard} tone={inv.status === "PAID" ? "primary" : "orange"} className="relative z-10 size-11 ring-4 ring-background" />
                      <div
                        onClick={() => router.push(`/invoices/${inv.id}`)}
                        className="surface flex min-w-0 flex-1 cursor-pointer flex-wrap items-center justify-between gap-x-4 gap-y-2 p-3.5 transition-colors hover:border-primary/40"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">{inv.client?.name}</p>
                          <p className="truncate text-sm text-muted-foreground">
                            {inv.invoiceNumber} · {inv.paidAt ? `soldée le ${formatDate(inv.paidAt)}` : `reste ${formatCurrency(inv.amountDue, inv.currency)}`}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className="font-display text-lg font-semibold text-success tabular">+ {formatCurrency(inv.amountPaid, inv.currency)}</span>
                          <StatusBadge meta={INVOICE_STATUS[inv.status]} />
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        );
      }}
    />
  );
}
