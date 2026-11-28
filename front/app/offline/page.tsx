import Link from "next/link";
import { WifiOff } from "lucide-react";
import { BRAND } from "@/lib/brand";

export const metadata = { title: "Hors ligne" };

export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="grid size-16 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <WifiOff className="size-8" aria-hidden />
      </div>
      <div className="max-w-sm space-y-2">
        <h1 className="font-display text-2xl font-semibold">Vous êtes hors ligne</h1>
        <p className="text-sm text-muted-foreground">
          Cette page n’a pas encore été ouverte avec une connexion, elle n’est donc pas disponible
          ici. Les pages que vous avez déjà consultées restent accessibles en lecture.
        </p>
      </div>
      <Link
        href="/dashboard"
        className="inline-flex h-11 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground"
      >
        Retour à {BRAND.name}
      </Link>
    </main>
  );
}
