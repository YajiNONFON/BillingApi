"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Check, FileText, Info, PieChart as PieIcon, Plus, ReceiptText, TrendingUp, Users2, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/app/page-header";
import { ErrorState } from "@/components/app/states";
import { Skeleton } from "@/components/ui/skeleton";
import { InstallPrompt } from "@/components/pwa/install-prompt";
import { Delta, KpiCard } from "@/components/dashboard/kpi-card";
import { PeriodBar, PeriodSelect } from "@/components/dashboard/period-bar";
import { ColorBars, Donut, Legend, SERIES, Sparkline, type Slice } from "@/components/dashboard/charts";
import { statsService } from "@/lib/api/services/stats.service";
import { useAllInvoices, useAllQuotes } from "@/lib/hooks/use-all";
import { buckets, invoiceStatusCounts, mainCurrency, metricsFor, pct, quoteStatusCounts, topClients } from "@/lib/dashboard-metrics";
import { resolveRange, usePeriod } from "@/lib/stores/period.store";
import { QUOTE_STATUS } from "@/lib/labels";
import { cn, formatCurrency } from "@/lib/utils";

const MONTHS = ["Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin", "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."];

function Card({ title, icon: Icon, aside, children, className }: { title: string; icon?: React.ComponentType<{ className?: string }>; aside?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("surface p-5", className)} aria-label={title}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 font-display text-lg font-semibold">
          {Icon && <Icon className="size-5 text-primary" aria-hidden />}
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

const Empty = ({ children }: { children: React.ReactNode }) => (
  <p className="grid min-h-40 place-items-center rounded-xl border border-dashed px-4 text-center text-sm text-muted-foreground">{children}</p>
);

function DashboardSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Chargement du tableau de bord">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-60 rounded-3xl" />)}</div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-96 rounded-3xl" />)}</div>
    </div>
  );
}

function GettingStarted({ steps }: { steps: { label: string; hint: string; href: string; done: boolean }[] }) {
  const next = steps.findIndex((s) => !s.done);
  return (
    <Card title="Pour démarrer" aside={<span className="text-xs text-muted-foreground">{steps.filter((s) => s.done).length}/{steps.length} étapes</span>}>
      <ol className="grid gap-3 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.label}>
            <Link href={s.href} className={cn("flex h-full items-start gap-3 rounded-2xl border p-4 transition-colors hover:border-primary/50", i === next && "border-primary/40 bg-accent/60")}>
              <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold", s.done ? "bg-primary text-primary-foreground" : i === next ? "bg-foreground text-background" : "bg-muted text-muted-foreground")}>
                {s.done ? <Check className="size-4" aria-hidden /> : i + 1}
              </span>
              <span>
                <span className="block text-sm font-semibold">{s.label}</span>
                <span className="block text-xs text-muted-foreground">{s.hint}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}

export default function DashboardPage() {
  const stats = useQuery({ queryKey: ["stats"], queryFn: statsService.getSummary });
  const invoicesQ = useAllInvoices();
  const quotesQ = useAllQuotes();
  const { key, from, to } = usePeriod();
  const [chosen, setChosen] = useState<string | null>(null);

  const invoices = useMemo(() => invoicesQ.data ?? [], [invoicesQ.data]);
  const quotes = useMemo(() => quotesQ.data ?? [], [quotesQ.data]);
  const isLoading = stats.isLoading || invoicesQ.isLoading || quotesQ.isLoading;
  const isError = (stats.isError && !stats.data) || (invoicesQ.isError && !invoicesQ.data);

  const currencies = useMemo(() => {
    const fromInvoices = mainCurrency(invoices);
    return fromInvoices.length ? fromInvoices : (stats.data?.currencies ?? []).map((c) => c.currency);
  }, [invoices, stats.data]);
  const cur = chosen && currencies.includes(chosen) ? chosen : (currencies[0] ?? "XOF");

  const { current, previous } = useMemo(() => resolveRange(key, from, to), [key, from, to]);
  const m = useMemo(() => metricsFor(invoices, quotes, cur, current), [invoices, quotes, cur, current]);
  const p = useMemo(() => metricsFor(invoices, quotes, cur, previous), [invoices, quotes, cur, previous]);

  const issued = useMemo(() => invoices.filter((i) => i.currency === cur && i.status !== "DRAFT" && i.status !== "CANCELLED"), [invoices, cur]);
  const sparkCollected = useMemo(() => buckets(issued, (i) => i.issueDate, (i) => i.amountPaid, current), [issued, current]);
  const sparkCount = useMemo(() => buckets(issued, (i) => i.issueDate, () => 1, current), [issued, current]);
  const sparkQuotes = useMemo(() => buckets(quotes.filter((q) => q.currency === cur && q.status !== "DRAFT" && q.status !== "CANCELLED"), (q) => q.createdAt, (q) => q.total, current), [quotes, cur, current]);

  const invCounts = useMemo(() => invoiceStatusCounts(invoices, cur, current), [invoices, cur, current]);
  const slices: Slice[] = [
    { key: "PAID", label: "Payées", value: invCounts.PAID ?? 0, color: SERIES[0] },
    { key: "SENT", label: "Envoyées", value: invCounts.SENT ?? 0, color: SERIES[1] },
    { key: "PARTIALLY_PAID", label: "Partiellement payées", value: invCounts.PARTIALLY_PAID ?? 0, color: SERIES[2] },
    { key: "OVERDUE", label: "En retard", value: invCounts.OVERDUE ?? 0, color: SERIES[3] },
    { key: "DRAFT", label: "Brouillons", value: invCounts.DRAFT ?? 0, color: SERIES[4] },
  ];
  const qCounts = useMemo(() => quoteStatusCounts(quotes, cur, current), [quotes, cur, current]);
  const qSlices: Slice[] = (["ACCEPTED", "SENT", "REJECTED", "EXPIRED", "DRAFT"] as const).map((s, i) => ({
    key: s, label: QUOTE_STATUS[s].label + (s === "SENT" || s === "ACCEPTED" ? "s" : ""), value: qCounts[s] ?? 0, color: [SERIES[0], SERIES[1], SERIES[3], SERIES[2], SERIES[4]][i],
  }));
  const clients = useMemo(() => topClients(invoices, cur, current), [invoices, cur, current]);

  // Encaissements par mois : vrais paiements (API stats), 5 derniers mois, le plus récent en haut.
  const months = useMemo(() => {
    const by = new Map((stats.data?.monthly ?? []).filter((x) => x.currency === cur).map((x) => [x.month, x.amount]));
    const now = new Date();
    const rows = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return { name: MONTHS[d.getMonth()], amount: by.get(k) ?? 0 };
    });
    return rows.slice(0, 5).map((r, i) => ({ ...r, delta: pct(r.amount, rows[i + 1].amount) }));
  }, [stats.data, cur]);
  const maxMonth = Math.max(1, ...months.map((x) => x.amount));
  const monthColors = [SERIES[0], SERIES[1], SERIES[2], SERIES[3], "var(--chart-6)"];

  const hasClients = (stats.data?.counts.clients ?? 0) > 0;
  const hasInvoices = invoices.length > 0;
  const brandNew = !isLoading && !isError && !hasClients && !hasInvoices && quotes.length === 0;
  const money = (n: number) => formatCurrency(n, cur);

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        description="Voici un aperçu de la performance de votre facturation."
        actions={
          <Button asChild className="rounded-full">
            <Link href="/invoices?new=1"><Plus className="size-4" aria-hidden /> <span className="hidden sm:inline">Nouvelle facture</span><span className="sm:hidden">Facture</span></Link>
          </Button>
        }
      />
      <div className="-mx-4 mb-5 overflow-x-auto px-4 pb-1 lg:hidden"><PeriodBar className="w-max" /></div>
      <InstallPrompt />

      {isError ? (
        <ErrorState onRetry={() => { stats.refetch(); invoicesQ.refetch(); quotesQ.refetch(); }} />
      ) : isLoading ? (
        <DashboardSkeleton />
      ) : brandNew ? (
        <div className="surface px-6 py-14 text-center">
          <span className="mx-auto mb-5 grid size-20 place-items-center rounded-full bg-accent ring-8 ring-accent/50">
            <span className="grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25"><ReceiptText className="size-7" aria-hidden /></span>
          </span>
          <h2 className="font-display text-2xl font-semibold">Bienvenue, commençons par un client</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">Une fois un client créé, vous pourrez lui envoyer un devis, puis une facture, et suivre ses paiements ici.</p>
          <Button asChild className="mt-6 rounded-full"><Link href="/clients?new=1"><Plus className="size-4" aria-hidden /> Ajouter un client</Link></Button>
        </div>
      ) : (
        <div className="space-y-5">
          {currencies.length > 1 && (
            <div className="flex gap-2" role="tablist" aria-label="Devise">
              {currencies.map((c) => (
                <button key={c} role="tab" aria-selected={c === cur} onClick={() => setChosen(c)} className={cn("h-9 rounded-full border px-4 text-sm font-medium", c === cur ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground")}>{c}</button>
              ))}
            </div>
          )}

          {!hasInvoices && (
            <GettingStarted
              steps={[
                { label: "Ajouter un client", hint: "La personne ou l’entreprise à facturer.", href: "/clients?new=1", done: hasClients },
                { label: "Envoyer un devis ou une facture", hint: "Chiffrez la prestation en quelques lignes.", href: "/invoices?new=1", done: hasInvoices || quotes.some((q) => q.status !== "DRAFT") },
                { label: "Enregistrer un paiement", hint: "Le reçu est généré automatiquement.", href: "/invoices", done: invoices.some((i) => i.amountPaid > 0) },
              ]}
            />
          )}

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
            <KpiCard
              icon={TrendingUp} tint="bg-chart-1" label="Encaissé" value={money(m.collected)} delta={pct(m.collected, p.collected)}
              chart={<Sparkline data={sparkCollected} color="var(--chart-1)" />}
              rows={[
                { label: "Facturé", value: money(m.billed), delta: pct(m.billed, p.billed) },
                { label: "Reste à percevoir", value: money(m.outstanding), delta: pct(m.outstanding, p.outstanding), inverse: true },
              ]}
            />
            <KpiCard
              icon={ReceiptText} tint="bg-chart-3" label="Factures émises" value={String(m.issuedCount)} delta={pct(m.issuedCount, p.issuedCount)}
              chart={<Sparkline data={sparkCount} color="var(--chart-3)" />}
              rows={[
                { label: "Panier moyen", value: money(m.avgBasket), delta: pct(m.avgBasket, p.avgBasket) },
                { label: `Factures en retard (${m.overdueCount})`, value: money(m.overdueAmount), delta: pct(m.overdueCount, p.overdueCount), inverse: true },
              ]}
            />
            <KpiCard
              className="md:col-span-2 xl:col-span-1"
              icon={FileText} tint="bg-chart-2" label="Valeur des devis" value={money(m.quotesValue)} delta={pct(m.quotesValue, p.quotesValue)}
              chart={<Sparkline data={sparkQuotes} color="var(--chart-2)" />}
              rows={[
                { label: "Devis acceptés", value: String(m.quotesAccepted), delta: pct(m.quotesAccepted, p.quotesAccepted) },
                { label: "Taux d’acceptation", value: `${m.acceptanceRate.toFixed(1).replace(".", ",")} %`, delta: p.acceptanceRate > 0 ? m.acceptanceRate - p.acceptanceRate : null },
              ]}
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
            <Card
              title="Taux d’encaissement" aside={<PeriodSelect />}
            >
              <Donut
                slices={slices}
                center={
                  <div>
                    <p className="font-display text-4xl font-semibold tabular">{m.collectionRate.toFixed(1).replace(".", ",")} %</p>
                    <Delta value={p.collectionRate > 0 ? m.collectionRate - p.collectionRate : null} className="justify-center" />
                  </div>
                }
              />
              <div className="mt-6"><Legend slices={slices} /></div>
              <p className="mt-4 flex items-start gap-1.5 text-xs text-muted-foreground"><Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />Répartition des factures émises sur la période, par statut.</p>
            </Card>

            <Card title="Encaissements" icon={TrendingUp} aside={<span className="whitespace-nowrap text-xs text-muted-foreground">5 derniers mois</span>}>
              {months.some((x) => x.amount > 0) ? (
                <ul className="space-y-5 pt-1">
                  {months.map((r, i) => (
                    <li key={r.name} className="grid grid-cols-[3rem_1fr_auto] items-center gap-3">
                      <span className="text-[15px]">{r.name}</span>
                      <span className="h-3.5 overflow-hidden rounded-full bg-muted" aria-hidden>
                        <span className="block h-full rounded-full" style={{ width: `${Math.max(r.amount > 0 ? 4 : 0, (r.amount / maxMonth) * 100)}%`, background: monthColors[i] }} />
                      </span>
                      <span className="min-w-24 text-right">
                        <span className="block text-sm font-semibold tabular">{money(r.amount)}</span>
                        <Delta value={r.delta} className="text-xs" />
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty>Aucun paiement enregistré ces derniers mois. Les encaissements apparaîtront ici dès le premier paiement.</Empty>
              )}
            </Card>

            <div className="grid content-start gap-5 md:col-span-2 md:grid-cols-2 xl:col-span-1 xl:grid-cols-1">
              <Card title="Facturation par client" icon={BarChart3}>
                {clients.length ? <ColorBars data={clients} currency={cur} /> : <Empty>Aucune facture émise sur cette période.</Empty>}
              </Card>
              <Card title="Répartition des devis" icon={PieIcon}>
                {qSlices.some((s) => s.value > 0) ? (
                  <div className="flex items-center gap-4">
                    <Donut slices={qSlices} size={120} inner={0} outer={58} />
                    <div className="min-w-0 flex-1"><Legend slices={qSlices.filter((s) => s.value > 0)} /></div>
                  </div>
                ) : (
                  <Empty>Aucun devis sur cette période.</Empty>
                )}
              </Card>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { href: "/clients", icon: Users2, label: "clients", n: stats.data?.counts.clients ?? 0 },
              { href: "/quotes?status=SENT", icon: FileText, label: "devis en attente", n: stats.data?.counts.quotesPending ?? 0 },
              { href: "/contracts", icon: Wallet, label: "contrats à signer", n: stats.data?.counts.contractsPending ?? 0 },
            ].map(({ href, icon: Icon, label, n }) => (
              <Link key={label} href={href} className="surface flex flex-col items-center justify-center gap-1 rounded-2xl p-3 transition-colors hover:border-primary/40 sm:flex-row sm:gap-3">
                <Icon className="size-5 text-primary" aria-hidden />
                <span className="font-display text-xl font-semibold tabular">{n}</span>
                <span className="text-xs text-muted-foreground">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
