"use client";

import { useState } from "react";
import { CreditCard, FileCheck2, FileText, History, ReceiptText, ScrollText, UserRound, Users, type LucideIcon } from "lucide-react";
import { ResourceList } from "@/components/app/resource-list";
import { SolidIcon, groupBy, type SolidTone } from "@/components/app/kit";
import { auditService } from "@/lib/api/services/audit.service";
import { useList } from "@/lib/hooks/use-list";
import { auditSentence } from "@/lib/labels";
import type { AuditEntityType, AuditLog } from "@/lib/types";

const LIMIT = 15;
const KIND: Record<string, { icon: LucideIcon; tone: SolidTone }> = {
  USER: { icon: UserRound, tone: "grey" },
  CLIENT: { icon: Users, tone: "primary" },
  QUOTE: { icon: FileText, tone: "blue" },
  CONTRACT: { icon: ScrollText, tone: "purple" },
  INVOICE: { icon: ReceiptText, tone: "orange" },
  PAYMENT: { icon: CreditCard, tone: "primary" },
  RECEIPT: { icon: FileCheck2, tone: "blue" },
};
function dayLabel(iso: string) {
  const d = new Date(iso);
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(new Date()) - day(d)) / 86400000);
  if (diff === 0) return "Aujourd’hui";
  if (diff === 1) return "Hier";
  return new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(d);
}
const FILTERS = [
  { value: "CLIENT", label: "Clients" },
  { value: "QUOTE", label: "Devis" },
  { value: "CONTRACT", label: "Contrats" },
  { value: "INVOICE", label: "Factures" },
  { value: "PAYMENT", label: "Paiements" },
  { value: "RECEIPT", label: "Reçus" },
];

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [entity, setEntity] = useState("");
  const list = useList(
    "audit-logs",
    { page, limit: LIMIT, entityType: (entity || undefined) as AuditEntityType | undefined },
    auditService.getAuditLogs,
  );

  return (
    <ResourceList<AuditLog>
      title="Activité"
      description="L’historique de ce qui a été créé, modifié ou envoyé dans votre compte."
      {...list}
      page={page} limit={LIMIT} onPage={setPage}
      filters={FILTERS} filter={entity} onFilter={(v) => { setEntity(v); setPage(1); }}
      empty={{ icon: History, title: "Aucune activité", description: "Vos actions apparaîtront ici au fur et à mesure." }}
      getKey={(l) => l.id}
      renderItem={() => null}
      renderList={(items) => (
        <div className="space-y-7">
          {groupBy(items, (l) => dayLabel(l.createdAt)).map((g) => (
            <section key={g.key}>
              <h2 className="mb-3 font-display text-base font-semibold first-letter:uppercase">{g.key}</h2>
              <ol className="relative space-y-3 before:absolute before:bottom-4 before:left-5 before:top-4 before:w-px before:bg-border">
                {g.items.map((l) => {
                  const kind = KIND[l.entityType] ?? KIND.USER;
                  const sentence = auditSentence(l.action, l.entityType);
                  return (
                    <li key={l.id} className="relative flex items-center gap-4">
                      <SolidIcon icon={kind.icon} tone={kind.tone} className="relative z-10 size-10 ring-4 ring-background" iconClassName="size-4" />
                      <div className="surface flex min-w-0 flex-1 items-center justify-between gap-3 px-4 py-3">
                        <p className="min-w-0 truncate text-sm">{sentence.verb} <span className="font-semibold">{sentence.object}</span></p>
                        <time className="shrink-0 text-xs text-muted-foreground tabular" dateTime={l.createdAt}>
                          {new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date(l.createdAt))}
                        </time>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      )}
    />
  );
}
