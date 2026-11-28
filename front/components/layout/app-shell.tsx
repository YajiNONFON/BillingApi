"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, ChevronDown, Ellipsis, Headset, ArrowRight, FileText, ReceiptText, UserPlus, Plus, LogOut, Download, Moon, Sun } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { ADMIN_ITEM, NAV_GROUPS, TAB_ITEMS, isActive, type NavItem } from "./nav";
import { UserMenu, Avatar } from "./user-menu";
import { Logo, LogoMark } from "@/components/brand/logo";
import { PeriodBar } from "@/components/dashboard/period-bar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { statsService } from "@/lib/api/services/stats.service";
import { IOSInstallSheet } from "@/components/pwa/install-prompt";
import { useAuth } from "@/lib/hooks/use-auth";
import { useInstall } from "@/lib/hooks/use-install";
import { BRAND } from "@/lib/brand";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-sidebar-foreground/75 hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon className="size-[18px]" aria-hidden />
      {item.label}
    </Link>
  );
}

function DesktopSidebar({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
      <div className="border-b border-sidebar-border px-5 pb-5 pt-7"><Logo /></div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Navigation principale">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{group.title}</p>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <SidebarLink key={item.href} item={item} active={isActive(pathname, item.href)} />
              ))}
            </div>
          </div>
        ))}
        {isAdmin && (
          <div>
            <p className="px-3 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Administration</p>
            <SidebarLink item={ADMIN_ITEM} active={isActive(pathname, ADMIN_ITEM.href)} />
          </div>
        )}
      </nav>
      <div className="px-3 pb-3">
        <a href={BRAND.supportUrl} target="_blank" rel="noopener noreferrer" className="surface flex items-center gap-3 rounded-2xl p-3 transition-colors hover:border-primary/40">
          <Headset className="size-7 shrink-0 text-foreground" aria-hidden />
          <span className="text-sm leading-tight">
            <span className="block font-semibold">Besoin d’aide ?</span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">Contactez-nous <ArrowRight className="size-3" aria-hidden /></span>
          </span>
        </a>
      </div>
      <div className="border-t border-sidebar-border p-3">
        <UserMenu />
      </div>
    </aside>
  );
}

const QUICK_ACTIONS = [
  { label: "Nouvelle facture", href: "/invoices?new=1", icon: ReceiptText },
  { label: "Nouveau devis", href: "/quotes?new=1", icon: FileText },
  { label: "Nouveau client", href: "/clients?new=1", icon: UserPlus },
];

function MobileNav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { logout, user } = useAuth();
  const { canPrompt, needsIOSInstructions, promptInstall } = useInstall();
  const [quickOpen, setQuickOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [iosOpen, setIosOpen] = useState(false);

  const moreItems = [
    ...NAV_GROUPS.flatMap((g) => g.items).filter((i) => !TAB_ITEMS.some((t) => t.href === i.href)),
    ...(isAdmin ? [ADMIN_ITEM] : []),
  ];

  const tab = (item: NavItem) => {
    const active = isActive(pathname, item.href);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium",
          active ? "text-primary" : "text-muted-foreground",
        )}
      >
        <Icon className="size-5" aria-hidden />
        {item.label}
      </Link>
    );
  };

  return (
    <>
      <nav
        aria-label="Navigation principale"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-safe shadow-[0_-8px_24px_-16px_oklch(0.3_0.08_265/0.25)] backdrop-blur lg:hidden"
      >
        <div className="mx-auto flex max-w-lg items-stretch">
          {tab(TAB_ITEMS[0])}
          {tab(TAB_ITEMS[1])}
          <div className="relative flex flex-1 justify-center">
            <button
              onClick={() => setQuickOpen(true)}
              aria-label="Créer"
              className="absolute -top-5 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-background active:scale-95"
            >
              <Plus className="size-6" aria-hidden />
            </button>
          </div>
          {tab(TAB_ITEMS[2])}
          <button
            onClick={() => setMoreOpen(true)}
            className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground"
          >
            <Ellipsis className="size-5" aria-hidden />
            Plus
          </button>
        </div>
      </nav>

      <Drawer open={quickOpen} onOpenChange={setQuickOpen}>
        <DrawerContent>
          <DrawerHeader className="text-left"><DrawerTitle>Créer</DrawerTitle></DrawerHeader>
          <div className="grid gap-2 px-4 pb-8">
            {QUICK_ACTIONS.map(({ label, href, icon: Icon }) => (
              <button
                key={href}
                onClick={() => { setQuickOpen(false); router.push(href); }}
                className="flex items-center gap-3 surface rounded-2xl p-4 text-left text-sm font-medium active:bg-muted"
              >
                <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground"><Icon className="size-5" aria-hidden /></span>
                {label}
              </button>
            ))}
          </div>
        </DrawerContent>
      </Drawer>

      <Drawer open={moreOpen} onOpenChange={setMoreOpen}>
        <DrawerContent>
          <DrawerHeader className="flex-row items-center gap-3 text-left">
            {user && <Avatar name={`${user.firstName} ${user.lastName}`} className="size-10" />}
            <div className="min-w-0">
              <DrawerTitle className="truncate">{user ? `${user.firstName} ${user.lastName}` : "Menu"}</DrawerTitle>
              <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </DrawerHeader>
          <div className="grid grid-cols-3 gap-2 px-4 pb-3">
            {moreItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMoreOpen(false)}
                  className="flex flex-col items-center gap-2 surface rounded-2xl px-2 py-4 text-center text-xs font-medium active:bg-muted"
                >
                  <Icon className="size-5 text-primary" aria-hidden />
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="space-y-1 px-4 pb-8 pt-2">
            {(canPrompt || needsIOSInstructions) && (
              <button
                className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-sm"
                onClick={async () => {
                  setMoreOpen(false);
                  if (canPrompt) await promptInstall();
                  else setIosOpen(true);
                }}
              >
                <Download className="size-5 text-muted-foreground" aria-hidden /> Installer l’application
              </button>
            )}
            <button
              className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-sm"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            >
              {resolvedTheme === "dark" ? <Sun className="size-5 text-muted-foreground" aria-hidden /> : <Moon className="size-5 text-muted-foreground" aria-hidden />}
              {resolvedTheme === "dark" ? "Thème clair" : "Thème sombre"}
            </button>
            <button
              className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-sm text-destructive"
              onClick={async () => {
                setMoreOpen(false);
                await logout();
                toast.success("Vous êtes déconnecté");
                router.replace("/login");
              }}
            >
              <LogOut className="size-5" aria-hidden /> Se déconnecter
            </button>
          </div>
        </DrawerContent>
      </Drawer>
      <IOSInstallSheet open={iosOpen} onOpenChange={setIosOpen} />
    </>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return (
    <Button variant="ghost" size="icon" className="rounded-full" aria-label={dark ? "Passer au thème clair" : "Passer au thème sombre"} onClick={() => setTheme(dark ? "light" : "dark")}>
      {dark ? <Sun className="size-[18px]" aria-hidden /> : <Moon className="size-[18px]" aria-hidden />}
    </Button>
  );
}

/** Cloche : factures réellement en retard (données du tableau de bord). */
function Notifications() {
  const router = useRouter();
  const { data } = useQuery({ queryKey: ["stats"], queryFn: statsService.getSummary });
  const overdue = data?.overdueInvoices ?? [];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative rounded-full" aria-label={overdue.length ? `${overdue.length} facture(s) en retard` : "Notifications"}>
          <Bell className="size-[18px]" aria-hidden />
          {overdue.length > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-destructive ring-2 ring-background" aria-hidden />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Factures à relancer</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {overdue.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm text-muted-foreground">Rien à relancer pour le moment.</p>
        ) : (
          overdue.map((i) => (
            <DropdownMenuItem key={i.id} onClick={() => router.push(`/invoices/${i.id}`)} className="flex-col items-stretch gap-0.5">
              <span className="flex justify-between gap-3 text-sm font-medium"><span className="truncate">{i.client.name}</span><span className="tabular text-destructive">{formatCurrency(i.amountDue, i.currency)}</span></span>
              <span className="text-xs text-muted-foreground">{i.invoiceNumber} · échue le {formatDate(i.dueDate)}</span>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DesktopTopBar() {
  const pathname = usePathname();
  const onDashboard = pathname === "/dashboard";
  const today = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  return (
    <header className="sticky top-0 z-20 hidden items-center justify-between gap-4 bg-background/85 px-8 py-4 backdrop-blur lg:flex">
      {onDashboard ? <PeriodBar className="mx-auto" /> : <p className="text-sm text-muted-foreground first-letter:uppercase">{today}</p>}
      <div className={cn("flex items-center gap-1.5", onDashboard && "absolute right-8 top-1/2 -translate-y-1/2")}>
        <ThemeToggle />
        <Notifications />
        <UserMenu compact chevron />
      </div>
    </header>
  );
}

function MobileTopBar() {
  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between border-b bg-background/90 px-4 pb-2 backdrop-blur lg:hidden"
      style={{ paddingTop: "max(env(safe-area-inset-top), 0.5rem)" }}
    >
      <Link href="/dashboard" className="flex items-center gap-2.5">
        <LogoMark className="size-8" />
        <span className="font-display text-base font-semibold">{BRAND.name}</span>
      </Link>
      <div className="flex items-center gap-1">
        <Notifications />
        <UserMenu compact />
      </div>
    </header>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { isAdmin } = useAuth();
  return (
    <div className="min-h-dvh">
      <DesktopSidebar isAdmin={isAdmin} />
      <div className="lg:pl-64">
        <DesktopTopBar />
        <MobileTopBar />
        <main className="px-4 pb-28 pt-5 lg:px-8 lg:pb-12 lg:pt-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
      <MobileNav isAdmin={isAdmin} />
    </div>
  );
}
