import Image from "next/image";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

/** Logo d'origine du projet (public/img/logo-mark.png), posé sur une pastille blanche lisible en clair comme en sombre. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl bg-white p-1.5 ring-1 ring-black/5", className)}>
      <Image src="/img/logo-mark.png" alt={BRAND.name} width={40} height={35} className="h-auto w-full" priority />
    </span>
  );
}

/** Marque + nom, pour la barre latérale. */
export function Logo({ className, subtitle = true }: { className?: string; subtitle?: boolean }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <LogoMark />
      <span className="leading-tight">
        <span className="block font-display text-base font-semibold">{BRAND.name}</span>
        {subtitle && <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">{BRAND.company}</span>}
      </span>
    </span>
  );
}
