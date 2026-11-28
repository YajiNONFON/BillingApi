"use client";

import { Suspense, useState } from "react";
import { Ban, CalendarClock, CheckCircle2, Download, FileText, Hourglass, Pencil, Percent, Send, Trash2, XCircle } from "lucide-react";
import { ResourceList, RowMenu, type RowAction } from "@/components/app/resource-list";
import { Avatar } from "@/components/layout/user-menu";
import { StatTiles, relativeDays } from "@/components/app/kit";
import { useAllQuotes } from "@/lib/hooks/use-all";
import { StatusBadge } from "@/components/app/status-badge";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { QuoteDialog } from "@/components/dialogs/quote-dialog";
import { quotesService } from "@/lib/api/services/quotes.service";
import { useList } from "@/lib/hooks/use-list";
import { useDebounced } from "@/lib/hooks/use-debounced";
import { useDeletion, useStatusChange } from "@/lib/hooks/use-entity-actions";
import { useOpenOnNewParam } from "@/lib/hooks/use-new-param";
import { downloadPdf } from "@/lib/download";
import { QUOTE_STATUS } from "@/lib/labels";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import type { Quote, QuoteStatus } from "@/lib/types";

const LIMIT = 10;
const FILTERS = Object.entries(QUOTE_STATUS).map(([value, m]) => ({ value, label: m.label }));

function QuoteTiles() {
  const all = useAllQuotes();
  const q = all.data ?? [];
  const by = new Map<string, number>();
  for (const x of q) by.set(x.currency, (by.get(x.currency) ?? 0) + Number(x.total || 0));
  const cur = [...by.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "XOF";
  const mine = q.filter((x) => x.currency === cur);
  const total = (f: (x: Quote) => boolean) => mine.filter(f).reduce((t, x) => t + (Number(x.total) || 0), 0);
  const accepted = mine.filter((x) => x.status === "ACCEPTED");
  const sent = mine.filter((x) => x.status === "SENT");
  const decided = mine.filter((x) => x.status === "ACCEPTED" || x.status === "REJECTED");
  const rate = decided.length ? Math.round((accepted.length / decided.length) * 100) : 0;
  return (
    <StatTiles tiles={[
      { label: "Valeur des devis", value: formatCurrency(total((x) => x.status !== "CANCELLED"), cur), hint: `${mine.length} devis`, icon: FileText, tone: "blue" },
      { label: "En attente", value: formatCurrency(total((x) => x.status === "SENT"), cur), hint: `${sent.length} envoyé${sent.length > 1 ? "s" : ""}`, icon: Hourglass, tone: "orange" },
      { label: "Acceptés", value: formatCurrency(total((x) => x.status === "ACCEPTED"), cur), hint: `${accepted.length} devis`, icon: CheckCircle2, tone: "primary" },
      { label: "Taux d’acceptation", value: `${rate} %`, hint: "devis tranchés", icon: Percent, tone: "purple" },
    ]} />
  );
}

function QuotesContent() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState<Quote | undefined>();
  const [toDelete, setToDelete] = useState<Quote | null>(null);

  const debounced = useDebounced(search);
  const list = useList("quotes", { page, limit: LIMIT, search: debounced || undefined, status: status || undefined }, quotesService.getQuotes);
  const change = useStatusChange<QuoteStatus>("quotes", quotesService.updateStatus);
  const remove = useDeletion("quotes", quotesService.deleteQuote, "Devis supprimé");

  const openNew = () => { setSelected(undefined); setDialogOpen(true); };
  useOpenOnNewParam(openNew);

  const actionsFor = (q: Quote): RowAction[] => {
    const to = (label: string, s: QuoteStatus, icon: RowAction["icon"], danger = false): RowAction => ({
      label, icon, danger, onClick: () => change.mutate({ id: q.id, status: s }),
    });
    return [
      { label: "Modifier", icon: Pencil, hidden: q.status !== "DRAFT", onClick: () => { setSelected(q); setDialogOpen(true); } },
      { label: "Télécharger le PDF", icon: Download, onClick: () => downloadPdf(() => quotesService.downloadQuotePDF(q.id), q.quoteNumber) },
      { ...to("Marquer comme envoyé", "SENT", Send), hidden: q.status !== "DRAFT", separatorBefore: true },
      { ...to("Marquer comme accepté", "ACCEPTED", CheckCircle2), hidden: q.status !== "SENT" },
      { ...to("Marquer comme refusé", "REJECTED", XCircle), hidden: q.status !== "SENT" },
      { ...to("Annuler le devis", "CANCELLED", Ban, true), hidden: !["DRAFT", "SENT", "ACCEPTED"].includes(q.status), separatorBefore: true },
      { label: "Supprimer", icon: Trash2, danger: true, hidden: !["DRAFT", "CANCELLED"].includes(q.status), onClick: () => setToDelete(q) },
    ];
  };

  return (
    <>
      <ResourceList<Quote>
        title="Devis"
        description="Proposez un prix avant de démarrer. Un devis accepté peut devenir un contrat."
        newLabel="Nouveau devis"
        onNew={openNew}
        {...list}
        page={page} limit={LIMIT} onPage={setPage}
        search={search} onSearch={(v) => { setSearch(v); setPage(1); }}
        searchPlaceholder="Numéro, objet ou client…"
        filters={FILTERS} filter={status} onFilter={(v) => { setStatus(v); setPage(1); }}
        empty={{ icon: FileText, title: "Aucun devis", description: "Créez un devis pour le présenter à un client." }}
        getKey={(q) => q.id}
        renderItem={() => null}
        header={<QuoteTiles />}
        renderList={(items) => (
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((q) => {
              const exp = relativeDays(q.validUntil);
              const open = q.status === "SENT" || q.status === "DRAFT";
              return (
                <li
                  key={q.id}
                  onClick={q.status === "DRAFT" ? () => { setSelected(q); setDialogOpen(true); } : undefined}
                  className={cn("surface flex flex-col p-4 transition-all", q.status === "DRAFT" && "cursor-pointer hover:-translate-y-px hover:border-primary/40")}
                >
                  <div className="flex items-start gap-3">
                    <Avatar name={q.client?.name ?? "?"} className="size-11 text-sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{q.client?.name}</p>
                      <p className="truncate text-sm text-muted-foreground">{q.quoteNumber}{q.subject && ` · ${q.subject}`}</p>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}><RowMenu actions={actionsFor(q)} /></div>
                  </div>
                  <p className="mt-4 font-display text-2xl font-semibold tabular">{formatCurrency(q.total, q.currency)}</p>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t pt-3">
                    <StatusBadge meta={QUOTE_STATUS[q.status]} />
                    <span className={cn("inline-flex items-center gap-1.5 text-xs", open && exp && exp.days < 0 ? "font-medium text-destructive" : "text-muted-foreground")}>
                      <CalendarClock className="size-3.5" aria-hidden />
                      {open && exp ? (exp.days < 0 ? `Expiré ${exp.label}` : `Expire ${exp.label}`) : `Créé le ${formatDate(q.createdAt)}`}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      />
      <QuoteDialog open={dialogOpen} onOpenChange={setDialogOpen} quote={selected} />
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Supprimer ce devis ?"
        description={`Le devis ${toDelete?.quoteNumber ?? ""} sera supprimé définitivement.`}
        confirmText="Supprimer"
        isDangerous
        isLoading={remove.isPending}
        onConfirm={async () => { if (toDelete) { await remove.mutateAsync(toDelete.id).catch(() => {}); setToDelete(null); } }}
      />
    </>
  );
}

export default function QuotesPage() {
  return <Suspense><QuotesContent /></Suspense>;
}
