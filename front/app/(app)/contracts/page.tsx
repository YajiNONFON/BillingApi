"use client";

import { Suspense, useState } from "react";
import { Ban, Check, Download, Pencil, PenLine, ScrollText, Send, Trash2 } from "lucide-react";
import { ResourceList, RowMenu, type RowAction } from "@/components/app/resource-list";
import { SolidIcon } from "@/components/app/kit";
import { StatusBadge } from "@/components/app/status-badge";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ContractDialog } from "@/components/dialogs/contract-dialog";
import { contractsService } from "@/lib/api/services/contracts.service";
import { useList } from "@/lib/hooks/use-list";
import { useDebounced } from "@/lib/hooks/use-debounced";
import { useDeletion, useStatusChange } from "@/lib/hooks/use-entity-actions";
import { useOpenOnNewParam } from "@/lib/hooks/use-new-param";
import { downloadPdf } from "@/lib/download";
import { CONTRACT_STATUS } from "@/lib/labels";
import { cn, formatDate } from "@/lib/utils";
import type { Contract, ContractStatus } from "@/lib/types";

const LIMIT = 10;
const FILTERS = Object.entries(CONTRACT_STATUS).map(([value, m]) => ({ value, label: m.label }));

function ContractsContent() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState<Contract | undefined>();
  const [toDelete, setToDelete] = useState<Contract | null>(null);

  const debounced = useDebounced(search);
  const list = useList("contracts", { page, limit: LIMIT, search: debounced || undefined, status: status || undefined }, contractsService.getContracts);
  const change = useStatusChange<ContractStatus>("contracts", contractsService.updateStatus);
  const remove = useDeletion("contracts", contractsService.deleteContract, "Contrat supprimé");

  const openNew = () => { setSelected(undefined); setDialogOpen(true); };
  useOpenOnNewParam(openNew);

  const actionsFor = (c: Contract): RowAction[] => [
    { label: "Modifier", icon: Pencil, hidden: c.status !== "DRAFT", onClick: () => { setSelected(c); setDialogOpen(true); } },
    { label: "Télécharger le PDF", icon: Download, onClick: () => downloadPdf(() => contractsService.downloadContractPDF(c.id), c.contractNumber) },
    { label: "Marquer comme envoyé", icon: Send, hidden: c.status !== "DRAFT", separatorBefore: true, onClick: () => change.mutate({ id: c.id, status: "SENT" }) },
    { label: "Marquer comme signé", icon: PenLine, hidden: c.status !== "SENT", separatorBefore: true, onClick: () => change.mutate({ id: c.id, status: "SIGNED" }) },
    { label: "Annuler le contrat", icon: Ban, danger: true, hidden: !["DRAFT", "SENT"].includes(c.status), separatorBefore: true, onClick: () => change.mutate({ id: c.id, status: "CANCELLED" }) },
    { label: "Supprimer", icon: Trash2, danger: true, hidden: !["DRAFT", "CANCELLED"].includes(c.status), onClick: () => setToDelete(c) },
  ];

  return (
    <>
      <ResourceList<Contract>
        title="Contrats"
        description="Formalisez l’accord avec votre client à partir d’un devis accepté."
        newLabel="Nouveau contrat"
        onNew={openNew}
        {...list}
        page={page} limit={LIMIT} onPage={setPage}
        search={search} onSearch={(v) => { setSearch(v); setPage(1); }}
        searchPlaceholder="Numéro, titre ou client…"
        filters={FILTERS} filter={status} onFilter={(v) => { setStatus(v); setPage(1); }}
        empty={{ icon: ScrollText, title: "Aucun contrat", description: "Un contrat se crée à partir d’un devis accepté." }}
        getKey={(c) => c.id}
        renderItem={() => null}
        renderList={(items) => (
          <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {items.map((c) => {
              const cancelled = c.status === "CANCELLED";
              const reached = c.status === "SIGNED" ? 2 : c.status === "SENT" ? 1 : 0;
              const steps = ["Brouillon", "Envoyé", "Signé"];
              return (
                <li
                  key={c.id}
                  onClick={c.status === "DRAFT" ? () => { setSelected(c); setDialogOpen(true); } : undefined}
                  className={cn("surface p-4 transition-all", c.status === "DRAFT" && "cursor-pointer hover:-translate-y-px hover:border-primary/40")}
                >
                  <div className="flex items-start gap-3">
                    <SolidIcon icon={ScrollText} tone={cancelled ? "red" : c.status === "SIGNED" ? "primary" : "purple"} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{c.title}</p>
                      <p className="truncate text-sm text-muted-foreground">{c.client?.name} · {c.contractNumber}</p>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}><RowMenu actions={actionsFor(c)} /></div>
                  </div>

                  {cancelled ? (
                    <p className="mt-5 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">Contrat annulé</p>
                  ) : (
                    <ol className="mt-5 flex items-center" aria-label="Avancement du contrat">
                      {steps.map((label, i) => (
                        <li key={label} className={cn("flex items-center", i < steps.length - 1 && "flex-1")}>
                          <span className="flex flex-col items-center gap-1.5">
                            <span className={cn("grid size-7 place-items-center rounded-full text-xs font-bold", i <= reached ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                              {i < reached || (i === reached && c.status === "SIGNED") ? <Check className="size-3.5" aria-hidden /> : i + 1}
                            </span>
                            <span className={cn("text-[11px]", i <= reached ? "font-medium text-foreground" : "text-muted-foreground")}>{label}</span>
                          </span>
                          {i < steps.length - 1 && <span aria-hidden className={cn("mx-2 mb-5 h-0.5 flex-1 rounded-full", i < reached ? "bg-primary" : "bg-muted")} />}
                        </li>
                      ))}
                    </ol>
                  )}

                  <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                    <StatusBadge meta={CONTRACT_STATUS[c.status]} />
                    <span>{c.signedAt ? `Signé le ${formatDate(c.signedAt)}` : `Créé le ${formatDate(c.createdAt)}`}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      />
      <ContractDialog open={dialogOpen} onOpenChange={setDialogOpen} contract={selected} />
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Supprimer ce contrat ?"
        description={`Le contrat ${toDelete?.contractNumber ?? ""} sera supprimé définitivement.`}
        confirmText="Supprimer"
        isDangerous
        isLoading={remove.isPending}
        onConfirm={async () => { if (toDelete) { await remove.mutateAsync(toDelete.id).catch(() => {}); setToDelete(null); } }}
      />
    </>
  );
}

export default function ContractsPage() {
  return <Suspense><ContractsContent /></Suspense>;
}
