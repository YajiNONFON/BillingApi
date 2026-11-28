"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogoMark } from "@/components/brand/logo";
import { useAuthStore } from "@/lib/stores/auth.store";

export function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center bg-background" role="status" aria-label="Chargement">
      <LogoMark className="size-16 animate-pulse" />
    </div>
  );
}

/** Réserve une section aux utilisateurs connectés (et, si `admin`, aux administrateurs). */
export function ProtectedRoute({ children, admin = false }: { children: React.ReactNode; admin?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const status = useAuthStore((s) => s.status);
  const role = useAuthStore((s) => s.user?.role);

  useEffect(() => {
    if (status === "anonymous") {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    } else if (status === "authenticated" && admin && role !== "ADMIN") {
      router.replace("/dashboard");
    }
  }, [status, admin, role, pathname, router]);

  if (status !== "authenticated" || (admin && role !== "ADMIN")) return <Splash />;
  return <>{children}</>;
}
