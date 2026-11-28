"use client";

import { Building2, Calendar, FileText, Mail, MapPin, Pencil, Phone, ReceiptText, StickyNote } from "lucide-react";
import { Avatar } from "@/components/layout/user-menu";
import { DetailDialog } from "@/components/app/detail-dialog";
import { SolidIcon } from "@/components/app/kit";
import { Button } from "@/components/ui/button";
import { useAllInvoices, useAllQuotes } from "@/lib/hooks/use-all";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Client } from "@/lib/types";

function Row({ icon: Icon, label, children }: { icon: typeof Mail; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div className="break-words text-sm font-medium">{children}</div>
      </div>
    </div>
  );
}

/** Fiche de lecture d'un client : le formulaire de modification ne s'ouvre qu'avec le bouton « Modifier ». */
export function ClientDetailDialog({ client, onOpenChange, onEdit }: {
  client: Client | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (client: Client) => void;
}) {
  const invoices = useAllInvoices();
  const quotes = useAllQuotes();
  if (!client) return null;

  const mine = (invoices.data ?? []).filter((i) => i.clientId === client.id || i.client?.id === client.id);
  const live = mine.filter((i) => i.status !== "DRAFT" && i.status !== "CANCELLED");
  const cur = live[0]?.currency ?? "XOF";
  const billed = live.filter((i) => i.currency === cur).reduce((t, i) => t + (Number(i.total) || 0), 0);
  const paid = live.filter((i) => i.currency === cur).reduce((t, i) => t + (Number(i.amountPaid) || 0), 0);
  const quoteCount = (quotes.data ?? []).filter((q) => q.clientId === client.id || q.client?.id === client.id).length;
  const address = [client.address, [client.postalCode, client.city].filter(Boolean).join(" "), client.country].filter(Boolean).join(", ");

  return (
    <DetailDialog
      open
      onOpenChange={onOpenChange}
      leading={<Avatar name={client.name} className="size-12 text-base" />}
      title={client.name}
      subtitle={client.companyName || client.email}
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Fermer</Button>
          <Button onClick={() => onEdit(client)}><Pencil className="size-4" aria-hidden /> Modifier</Button>
        </>
      }
    >
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { icon: ReceiptText, tone: "blue" as const, value: String(mine.length), label: "factures" },
          { icon: FileText, tone: "orange" as const, value: String(quoteCount), label: "devis" },
          { icon: Calendar, tone: "primary" as const, value: formatCurrency(paid, cur), label: `payé sur ${formatCurrency(billed, cur)}` },
        ].map((t) => (
          <div key={t.label} className="rounded-2xl border p-3">
            <SolidIcon icon={t.icon} tone={t.tone} className="mx-auto size-9" iconClassName="size-4" />
            <p className="mt-2 truncate font-display text-sm font-semibold tabular">{t.value}</p>
            <p className="truncate text-[11px] text-muted-foreground">{t.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 divide-y">
        <Row icon={Mail} label="Email"><a href={`mailto:${client.email}`} className="hover:text-primary hover:underline">{client.email}</a></Row>
        {client.phone && <Row icon={Phone} label="Téléphone"><a href={`tel:${client.phone}`} className="hover:text-primary hover:underline">{client.phone}</a></Row>}
        {client.companyName && <Row icon={Building2} label="Entreprise">{client.companyName}</Row>}
        {address && <Row icon={MapPin} label="Adresse">{address}</Row>}
        {client.taxId && <Row icon={FileText} label={client.taxIdLabel || "Numéro fiscal"}>{client.taxId}</Row>}
        {client.notes && <Row icon={StickyNote} label="Notes"><span className="whitespace-pre-line font-normal">{client.notes}</span></Row>}
        <Row icon={Calendar} label="Client depuis">{formatDate(client.createdAt)}</Row>
      </div>
    </DetailDialog>
  );
}
