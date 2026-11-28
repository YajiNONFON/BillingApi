import Link from "next/link";
import { UserRound } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

type Mode = "login" | "register";

function ModeToggle({ mode, className }: { mode: Mode; className?: string }) {
  const item = (m: Mode, href: string, label: string) => (
    <Link
      href={href}
      aria-current={mode === m ? "page" : undefined}
      className={cn(
        "rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider transition-colors",
        mode === m ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
    </Link>
  );
  return (
    <div className={cn("inline-flex items-center rounded-full border bg-card p-1 shadow-lg", className)}>
      {item("login", "/login", "Connexion")}
      {item("register", "/register", "Inscription")}
    </div>
  );
}

export function AuthShell({ mode, title, subtitle, children, footer }: {
  mode: Mode; title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode;
}) {
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden bg-[linear-gradient(135deg,oklch(0.93_0.06_155),oklch(0.97_0.02_200)_55%,oklch(0.94_0.04_250))] px-4 py-8 pt-safe dark:bg-[linear-gradient(135deg,oklch(0.14_0.04_265),oklch(0.2_0.06_200)_60%,oklch(0.17_0.05_265))]">
      <div aria-hidden className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-primary/15 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-24 right-0 size-80 rounded-full bg-[oklch(0.62_0.19_255/0.15)] blur-3xl" />

      <div className="relative w-full max-w-4xl overflow-visible rounded-[2rem] bg-card shadow-[0_30px_80px_-30px_oklch(0.3_0.08_160/0.45)] md:grid md:grid-cols-2">
        <ModeToggle mode={mode} className="absolute left-1/2 top-7 z-20 hidden -translate-x-1/2 md:inline-flex" />

        {/* Panneau gauche : message d'accueil */}
        <aside className="relative flex flex-col justify-between overflow-hidden rounded-t-[2rem] bg-[linear-gradient(150deg,oklch(0.62_0.17_150),oklch(0.42_0.12_165))] p-8 text-white md:rounded-l-[2rem] md:rounded-tr-none md:p-12">
          <div aria-hidden className="absolute -right-16 -top-16 size-64 rounded-full bg-white/10" />
          <div aria-hidden className="absolute -bottom-20 -left-10 size-72 rounded-full bg-white/10" />
          <div aria-hidden className="absolute bottom-24 right-10 size-24 rounded-full bg-white/10" />
          <div className="relative flex items-center gap-3 md:mt-14">
            <LogoMark className="size-10" />
            <div className="leading-tight">
              <p className="font-display text-base font-semibold">{BRAND.name}</p>
              <p className="text-[10px] uppercase tracking-wider text-white/70">{BRAND.company}</p>
            </div>
          </div>
          <div className="relative mt-8 md:mt-0">
            <h2 className="font-display text-4xl font-bold uppercase leading-none tracking-tight md:text-5xl">
              {mode === "login" ? "Bon retour !" : "Bienvenue !"}
            </h2>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/80">
              {mode === "login"
                ? "Retrouvez vos devis, factures et paiements là où vous les aviez laissés."
                : "Créez votre compte en quelques étapes et émettez votre première facture dès aujourd’hui."}
            </p>
          </div>
          <p className="relative mt-8 hidden text-xs text-white/60 md:block">© {new Date().getFullYear()} {BRAND.company}</p>
        </aside>

        {/* Panneau droit : formulaire */}
        <main className="px-6 pb-8 pt-8 sm:px-12 md:py-12 md:pt-24">
          <div className="mb-6 flex justify-center md:hidden"><ModeToggle mode={mode} className="shadow-sm" /></div>
          <div className="mx-auto w-full max-w-sm">
            <div className="mb-5 flex flex-col items-center text-center">
              <span className="grid size-16 place-items-center rounded-full bg-[linear-gradient(150deg,oklch(0.7_0.16_150),oklch(0.5_0.14_165))] text-white shadow-lg shadow-primary/30 ring-4 ring-primary/10">
                <UserRound className="size-8" aria-hidden />
              </span>
              <h1 className="mt-4 font-display text-2xl font-semibold">{title}</h1>
              {subtitle && <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            {children}
            {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
          </div>
        </main>
      </div>
    </div>
  );
}
