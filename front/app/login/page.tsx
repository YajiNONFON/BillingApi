"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Info, Loader2, Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/hooks/use-auth";
import { getErrorMessage } from "@/lib/api/errors";
import { BRAND } from "@/lib/brand";
import { loginSchema } from "@/lib/validations/auth";

/** N'accepte qu'un chemin interne (évite les redirections ouvertes vers un autre site). */
const safeNext = (value: string | null) => (value && value.startsWith("/") && !value.startsWith("//") ? value : null);

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { login, status } = useAuth();
  const next = safeNext(params.get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [waking, setWaking] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status === "authenticated") router.replace(next ?? "/dashboard");
  }, [status, next, router]);

  // Le serveur gratuit s'endort : après 6 s on explique l'attente au lieu de laisser croire à un plantage.
  useEffect(() => {
    if (!busy) { setWaking(false); return; }
    const id = setTimeout(() => setWaking(true), 6000);
    return () => clearTimeout(id);
  }, [busy]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const f = parsed.error.flatten().fieldErrors;
      setFieldErrors({ email: f.email?.[0], password: f.password?.[0] });
      return;
    }
    setFieldErrors({});

    setBusy(true);
    try {
      await login(parsed.data);
      router.replace(next ?? "/dashboard");
    } catch (err) {
      // L'erreur est AFFICHÉE (et non avalée) : mot de passe erroné, serveur injoignable, trop de tentatives…
      setError(getErrorMessage(err, "Connexion impossible. Réessayez."));
      setPassword("");
      passwordRef.current?.focus();
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      mode="login"
      title="Connexion"
      subtitle="Entrez vos identifiants pour continuer."
      footer={<>Pas encore de compte ? <Link href="/register" className="font-medium text-primary hover:underline">Créer un compte</Link></>}
    >
      {params.get("expired") === "1" && !error && (
        <div role="status" className="mb-5 flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden /> Votre session a expiré. Reconnectez-vous pour continuer.
        </div>
      )}
      {error && (
        <div role="alert" className="mb-5 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email" className="sr-only">Email</Label>
          <div className="relative">
            <Input
              id="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none"
              value={email} onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!fieldErrors.email} aria-describedby={fieldErrors.email ? "email-err" : undefined}
              className="h-12 rounded-full bg-muted/50 px-5 pr-11" placeholder="Email"
            />
            <Mail className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          </div>
          {fieldErrors.email && <p id="email-err" className="text-xs text-destructive">{fieldErrors.email}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password" className="sr-only">Mot de passe</Label>
          <PasswordInput
            id="password" ref={passwordRef} autoComplete="current-password" placeholder="Mot de passe" className="h-12 rounded-full bg-muted/50 px-5 pr-12"
            value={password} onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!fieldErrors.password} aria-describedby={fieldErrors.password ? "pw-err" : undefined}
          />
          {fieldErrors.password && <p id="pw-err" className="text-xs text-destructive">{fieldErrors.password}</p>}
        </div>
        <p className="text-right text-xs"><a href={BRAND.supportUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary hover:underline">Mot de passe oublié ?</a></p>
        <Button type="submit" className="h-12 w-full rounded-full bg-[linear-gradient(90deg,oklch(0.66_0.17_150),oklch(0.5_0.14_165))] text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-primary/25 hover:opacity-95" disabled={busy}>
          {busy ? <><Loader2 className="size-4 animate-spin" aria-hidden /> Connexion…</> : "Se connecter"}
        </Button>
        {waking && (
          <p role="status" className="text-center text-xs text-muted-foreground">
            Le serveur se réveille, cela peut prendre jusqu’à une minute la première fois…
          </p>
        )}
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
