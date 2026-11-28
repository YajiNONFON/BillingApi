"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, Ban, CheckCircle2, ShieldCheck, ShieldOff, UserCheck, UserPlus, Users, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/app/page-header";
import { ItemCard, ResourceList } from "@/components/app/resource-list";
import { ErrorState } from "@/components/app/states";
import { Avatar } from "@/components/layout/user-menu";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { adminService, type AdminUser, type LoginEvent } from "@/lib/api/services/admin.service";
import { getErrorMessage } from "@/lib/api/errors";
import { useList } from "@/lib/hooks/use-list";
import { useDebounced } from "@/lib/hooks/use-debounced";
import { useAuth } from "@/lib/hooks/use-auth";
import { cn, formatDate, formatDateTime, timeAgo } from "@/lib/utils";

const TABS = [
  { key: "overview", label: "Vue d’ensemble" },
  { key: "users", label: "Utilisateurs" },
  { key: "logins", label: "Connexions" },
] as const;
type Tab = (typeof TABS)[number]["key"];

const REASONS: Record<string, string> = {
  UNKNOWN_EMAIL: "Email inconnu",
  WRONG_PASSWORD: "Mot de passe erroné",
  DEACTIVATED: "Compte désactivé",
};

/** Déduit un libellé court « Chrome · Windows » du user-agent. */
function deviceLabel(ua: string | null): string {
  if (!ua) return "Appareil inconnu";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Navigateur";
  const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${browser} · ${os}` : browser;
}

function Overview() {
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ["admin", "overview"], queryFn: adminService.overview });
  if (isError) return <ErrorState onRetry={refetch} />;
  if (isLoading || !data) return <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>;

  const cards = [
    { label: "Utilisateurs", value: data.users.total, icon: Users },
    { label: "Nouveaux (7 j)", value: data.users.new7d, icon: UserPlus },
    { label: "Actifs (7 j)", value: data.users.active7d, icon: UserCheck },
    { label: "Connexions (24 h)", value: data.logins.last24h, icon: Activity },
    { label: "Échecs (24 h)", value: data.logins.failedLast24h, icon: XCircle, danger: data.logins.failedLast24h > 5 },
    { label: "Clients", value: data.content.clients, icon: Users },
    { label: "Devis", value: data.content.quotes, icon: Users },
    { label: "Factures", value: data.content.invoices, icon: Users },
  ];
  const rows = data.loginsByDay.map((d) => ({ ...d, name: d.day.slice(8, 10) + "/" + d.day.slice(5, 7) }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="surface p-4">
            <div className="flex items-center justify-between text-muted-foreground"><span className="text-xs font-medium uppercase tracking-wide">{c.label}</span><c.icon className="size-4" aria-hidden /></div>
            <p className={cn("mt-2 font-display text-2xl font-semibold tabular", c.danger && "text-destructive")}>{c.value}</p>
          </div>
        ))}
      </div>
      <section className="surface p-4 sm:p-5">
        <h2 className="mb-1 font-display text-lg font-semibold">Connexions par jour</h2>
        <p className="mb-3 text-sm text-muted-foreground">14 derniers jours — réussies et échouées</p>
        {rows.length ? (
          <div className="h-60" role="img" aria-label="Connexions par jour">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--foreground)", fontSize: 13 }} />
                <Bar dataKey="success" name="Réussies" stackId="a" fill="var(--primary)" radius={[0, 0, 2, 2]} />
                <Bar dataKey="failed" name="Échouées" stackId="a" fill="var(--destructive)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <p className="py-10 text-center text-sm text-muted-foreground">Aucune connexion enregistrée pour l’instant.</p>}
      </section>
    </div>
  );
}

function UsersTab() {
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [target, setTarget] = useState<{ user: AdminUser; action: "toggle" | "role" } | null>(null);
  const debounced = useDebounced(search);
  const list = useList("admin", { scope: "users", page, limit: 15, q: debounced || undefined }, (p) => adminService.users({ page: p.page, limit: p.limit, q: p.q }));

  const mutate = useMutation({
    mutationFn: async () => {
      if (!target) return;
      const { user, action } = target;
      if (action === "toggle") await adminService.setActive(user.id, user.deletedAt !== null);
      else await adminService.setRole(user.id, user.role === "ADMIN" ? "USER" : "ADMIN");
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin"] }); toast.success("Compte mis à jour"); setTarget(null); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const t = target?.user;
  return (
    <>
      <ResourceList<AdminUser>
        title="" {...list} page={page} limit={15} onPage={setPage}
        search={search} onSearch={(v) => { setSearch(v); setPage(1); }} searchPlaceholder="Nom, email ou entreprise…"
        empty={{ icon: Users, title: "Aucun utilisateur" }}
        getKey={(u) => u.id}
        renderItem={(u) => (
          <ItemCard
            className={u.deletedAt ? "opacity-60" : undefined}
            leading={<Avatar name={`${u.firstName} ${u.lastName}`} className="size-11 text-sm" />}
            title={<>{u.firstName} {u.lastName}{u.role === "ADMIN" && <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">Admin</span>}{u.deletedAt && <span className="ml-2 rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-medium text-destructive">Désactivé</span>}</>}
            subtitle={`${u.companyName} · ${u.email}`}
            meta={<><span>Dernière connexion : {timeAgo(u.lastLoginAt)}</span><span>{u.loginCount} connexion(s)</span><span>{u._count.invoices} facture(s)</span></>}
            actions={[
              { label: u.role === "ADMIN" ? "Retirer le rôle admin" : "Passer administrateur", icon: u.role === "ADMIN" ? ShieldOff : ShieldCheck, hidden: u.id === me?.id, onClick: () => setTarget({ user: u, action: "role" }) },
              { label: u.deletedAt ? "Réactiver le compte" : "Désactiver le compte", icon: u.deletedAt ? CheckCircle2 : Ban, danger: !u.deletedAt, hidden: u.id === me?.id, onClick: () => setTarget({ user: u, action: "toggle" }) },
            ]}
          />
        )}
      />
      <ConfirmDialog
        open={!!target}
        onOpenChange={(o) => !o && setTarget(null)}
        title={target?.action === "role" ? "Modifier le rôle ?" : t?.deletedAt ? "Réactiver ce compte ?" : "Désactiver ce compte ?"}
        description={target?.action === "role"
          ? `${t?.firstName} ${t?.lastName} ${t?.role === "ADMIN" ? "n’aura plus accès" : "aura accès"} à l’espace d’administration.`
          : t?.deletedAt ? `${t?.firstName} ${t?.lastName} pourra de nouveau se connecter.` : `${t?.firstName} ${t?.lastName} sera déconnecté immédiatement et ne pourra plus se connecter.`}
        confirmText="Confirmer"
        isDangerous={target?.action === "toggle" && !t?.deletedAt}
        isLoading={mutate.isPending}
        onConfirm={() => mutate.mutate()}
      />
    </>
  );
}

function LoginsTab() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debounced = useDebounced(search);
  const list = useList("admin", { scope: "logins", page, limit: 20, status: status || undefined, q: debounced || undefined }, (p) => adminService.logins({ page: p.page, limit: p.limit, status: p.status, q: p.q }));

  return (
    <ResourceList<LoginEvent>
      title="" {...list} page={page} limit={20} onPage={setPage}
      search={search} onSearch={(v) => { setSearch(v); setPage(1); }} searchPlaceholder="Rechercher un email…"
      filters={[{ value: "success", label: "Réussies" }, { value: "failed", label: "Échouées" }]} filter={status} onFilter={(v) => { setStatus(v); setPage(1); }}
      empty={{ icon: Activity, title: "Aucune connexion enregistrée" }}
      getKey={(e) => e.id}
      renderItem={(e) => (
        <ItemCard
          leading={<span className={cn("grid size-10 shrink-0 place-items-center rounded-full", e.success ? "bg-success text-white dark:text-background" : "bg-destructive text-white")}>{e.success ? <CheckCircle2 className="size-5" aria-hidden /> : <XCircle className="size-5" aria-hidden />}</span>}
          title={e.user ? `${e.user.firstName} ${e.user.lastName}` : e.email}
          subtitle={e.user ? e.email : "Compte inexistant"}
          meta={<><span>{deviceLabel(e.userAgent)}</span>{e.ipAddress && <span>IP {e.ipAddress}</span>}</>}
          trailing={
            <div className="text-right">
              <p className="text-xs text-muted-foreground tabular">{formatDateTime(e.createdAt)}</p>
              {!e.success && <p className="text-xs font-medium text-destructive">{REASONS[e.failureReason ?? ""] ?? "Échec"}</p>}
            </div>
          }
        />
      )}
    />
  );
}

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("overview");
  return (
    <>
      <PageHeader title="Administration" description="Qui utilise la plateforme, et quand." />
      <div className="mb-5 flex gap-1 overflow-x-auto rounded-xl bg-muted p-1" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
            className={cn("h-10 flex-1 whitespace-nowrap rounded-lg px-4 text-sm font-medium transition-colors", tab === t.key ? "bg-card shadow-sm" : "text-muted-foreground")}
          >{t.label}</button>
        ))}
      </div>
      {tab === "overview" && <Overview />}
      {tab === "users" && <UsersTab />}
      {tab === "logins" && <LoginsTab />}
    </>
  );
}
