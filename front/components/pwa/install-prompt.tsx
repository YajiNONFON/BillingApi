"use client";

import { useEffect, useState } from "react";
import { Download, Share, SquarePlus, X } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useInstall } from "@/lib/hooks/use-install";
import { BRAND } from "@/lib/brand";

const DISMISS_KEY = "eya-install-dismissed";
const DISMISS_DAYS = 14;

/** Feuille d'instructions iPhone/iPad (Safari n'expose pas d'API d'installation). */
export function IOSInstallSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle>Installer {BRAND.name} sur l’iPhone</DrawerTitle>
          <DrawerDescription>Deux touches dans Safari, et l’app s’ouvre comme une vraie application.</DrawerDescription>
        </DrawerHeader>
        <ol className="space-y-4 px-4 pb-8 text-sm">
          <li className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted"><Share className="size-4" aria-hidden /></span>
            <span>Touchez le bouton <strong>Partager</strong> en bas de Safari (le carré avec une flèche vers le haut).</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted"><SquarePlus className="size-4" aria-hidden /></span>
            <span>Faites défiler, puis touchez <strong>Sur l’écran d’accueil</strong> et confirmez avec <strong>Ajouter</strong>.</span>
          </li>
          <li className="text-muted-foreground">
            Ouvrez ensuite l’app depuis l’icône sur votre écran d’accueil. Cela ne fonctionne que dans Safari, pas dans Chrome ou dans une autre appli.
          </li>
        </ol>
      </DrawerContent>
    </Drawer>
  );
}

/** Bannière « Installer l'application », affichée une fois connecté, ignorable 14 jours. */
export function InstallPrompt() {
  const { canPrompt, needsIOSInstructions, promptInstall } = useInstall();
  const [dismissed, setDismissed] = useState(true);
  const [iosOpen, setIosOpen] = useState(false);

  useEffect(() => {
    const until = Number(localStorage.getItem(DISMISS_KEY) ?? 0);
    setDismissed(Date.now() < until);
  }, []);

  if (dismissed || !(canPrompt || needsIOSInstructions)) return <IOSInstallSheet open={iosOpen} onOpenChange={setIosOpen} />;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_DAYS * 86400000));
    setDismissed(true);
  };

  return (
    <>
      <div
        role="region"
        aria-label="Installer l’application"
        className="mb-4 flex items-center gap-3 surface rounded-2xl p-3"
      >
        <Image src="/icons/icon-192.png" alt="" width={44} height={44} className="rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">Installez {BRAND.name}</p>
          <p className="truncate text-xs text-muted-foreground">Accès direct depuis l’écran d’accueil, plein écran, utilisable hors ligne.</p>
        </div>
        <Button
          size="sm"
          onClick={async () => {
            if (canPrompt) {
              const accepted = await promptInstall();
              if (accepted) setDismissed(true);
            } else {
              setIosOpen(true);
            }
          }}
        >
          <Download className="size-4" aria-hidden /> Installer
        </Button>
        <button
          onClick={dismiss}
          aria-label="Plus tard"
          className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
        >
          <X className="size-4" />
        </button>
      </div>
      <IOSInstallSheet open={iosOpen} onOpenChange={setIosOpen} />
    </>
  );
}
