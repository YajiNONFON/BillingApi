"use client";

import { Suspense, useState } from "react";
import { Eye, Mail, MapPin, Pencil, Phone, Trash2, Users } from "lucide-react";
import { ResourceList, ItemCard } from "@/components/app/resource-list";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ClientDetailDialog } from "@/components/dialogs/client-detail-dialog";
import { ClientDialog } from "@/components/dialogs/client-dialog";
import { Avatar } from "@/components/layout/user-menu";
import { clientsService } from "@/lib/api/services/clients.service";
import { useList } from "@/lib/hooks/use-list";
import { useDebounced } from "@/lib/hooks/use-debounced";
import { useDeletion } from "@/lib/hooks/use-entity-actions";
import { useOpenOnNewParam } from "@/lib/hooks/use-new-param";
import type { Client } from "@/lib/types";

const LIMIT = 10;

function ClientsContent() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState<Client | undefined>();
  const [toDelete, setToDelete] = useState<Client | null>(null);
  const [viewing, setViewing] = useState<Client | null>(null);

  const debounced = useDebounced(search);
  const list = useList("clients", { page, limit: LIMIT, search: debounced || undefined }, clientsService.getClients);
  const remove = useDeletion("clients", clientsService.deleteClient, "Client supprimé");

  const openNew = () => { setSelected(undefined); setDialogOpen(true); };
  useOpenOnNewParam(openNew);

  return (
    <>
      <ResourceList<Client>
        title="Clients"
        description="Les personnes et entreprises à qui vous facturez."
        newLabel="Nouveau client"
        onNew={openNew}
        {...list}
        page={page} limit={LIMIT} onPage={setPage}
        search={search} onSearch={(v) => { setSearch(v); setPage(1); }}
        searchPlaceholder="Rechercher par nom, email ou entreprise…"
        empty={{ icon: Users, title: "Aucun client pour l’instant", description: "Ajoutez votre premier client pour pouvoir lui envoyer un devis ou une facture." }}
        getKey={(c) => c.id}
        renderItem={(c) => (
          <ItemCard
            leading={<Avatar name={c.name} className="size-11 text-sm" />}
            title={c.name}
            subtitle={c.companyName || c.email}
            meta={
              <>
                {c.companyName && <span className="inline-flex items-center gap-1"><Mail className="size-3.5" aria-hidden />{c.email}</span>}
                {c.phone && <span className="inline-flex items-center gap-1"><Phone className="size-3.5" aria-hidden />{c.phone}</span>}
                {c.city && <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" aria-hidden />{c.city}</span>}
              </>
            }
            onClick={() => setViewing(c)}
            actions={[
              { label: "Voir la fiche", icon: Eye, onClick: () => setViewing(c) },
              { label: "Modifier", icon: Pencil, onClick: () => { setSelected(c); setDialogOpen(true); } },
              { label: "Supprimer", icon: Trash2, danger: true, separatorBefore: true, onClick: () => setToDelete(c) },
            ]}
          />
        )}
      />
      <ClientDetailDialog client={viewing} onOpenChange={(o) => !o && setViewing(null)} onEdit={(c) => { setViewing(null); setSelected(c); setDialogOpen(true); }} />
      <ClientDialog open={dialogOpen} onOpenChange={setDialogOpen} client={selected} />
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Supprimer ce client ?"
        description={`« ${toDelete?.name} » sera retiré de votre liste. Ses devis et factures existants sont conservés.`}
        confirmText="Supprimer"
        isDangerous
        isLoading={remove.isPending}
        onConfirm={async () => { if (toDelete) { await remove.mutateAsync(toDelete.id).catch(() => {}); setToDelete(null); } }}
      />
    </>
  );
}

export default function ClientsPage() {
  return <Suspense><ClientsContent /></Suspense>;
}
