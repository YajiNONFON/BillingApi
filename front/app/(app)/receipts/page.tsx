"use client";

import { useState } from "react";
import { FileCheck2, Download } from "lucide-react";
import { ResourceList } from "@/components/app/resource-list";
import { Button } from "@/components/ui/button";
import { SolidIcon } from "@/components/app/kit";
import { receiptsService } from "@/lib/api/services/receipts.service";
import { useList } from "@/lib/hooks/use-list";
import { useDebounced } from "@/lib/hooks/use-debounced";
import { downloadPdf } from "@/lib/download";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Receipt } from "@/lib/types";

const LIMIT = 10;

export default function ReceiptsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debounced = useDebounced(search);
  const list = useList("receipts", { page, limit: LIMIT, search: debounced || undefined }, receiptsService.getReceipts);

  return (
    <ResourceList<Receipt>
      title="Reçus"
      description="Générés automatiquement dès qu’une facture est soldée."
      {...list}
      page={page} limit={LIMIT} onPage={setPage}
      search={search} onSearch={(v) => { setSearch(v); setPage(1); }}
      searchPlaceholder="Numéro de reçu ou client…"
      empty={{ icon: FileCheck2, title: "Aucun reçu", description: "Un reçu apparaît ici dès qu’une facture est entièrement payée." }}
      getKey={(r) => r.id}
      renderItem={() => null}
      renderList={(items) => (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((r) => (
            <li key={r.id} className="surface relative overflow-hidden">
              <div className="flex items-center gap-3 p-4">
                <SolidIcon icon={FileCheck2} tone="primary" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{r.receiptNumber}</p>
                  <p className="truncate text-sm text-muted-foreground">{r.client?.name}</p>
                </div>
              </div>
              <p className="px-4 pb-4 font-display text-2xl font-semibold tabular">{formatCurrency(r.total, r.currency)}</p>
              {/* ligne de perforation du ticket */}
              <div className="relative">
                <span aria-hidden className="absolute -left-2.5 -top-2.5 size-5 rounded-full border bg-background" />
                <span aria-hidden className="absolute -right-2.5 -top-2.5 size-5 rounded-full border bg-background" />
                <div className="rule-dashed mx-4 h-px" />
              </div>
              <div className="flex items-center justify-between gap-2 p-4 pt-3">
                <div className="min-w-0 text-xs text-muted-foreground">
                  <p>Émis le {formatDate(r.issuedAt)}</p>
                  <p className="truncate">Facture {r.invoice?.invoiceNumber}</p>
                </div>
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => downloadPdf(() => receiptsService.downloadReceiptPDF(r.id), r.receiptNumber)}>
                  <Download className="size-4" aria-hidden /> PDF
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    />
  );
}
