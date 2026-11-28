"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, Check, ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/hooks/use-auth";
import { authService } from "@/lib/api/services/auth.service";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";
import { COUNTRIES } from "@/lib/countries";
import { registerSchema } from "@/lib/validations/auth";
import { cn } from "@/lib/utils";

type Form = {
  firstName: string; lastName: string; email: string; companyName: string;
  country: string; password: string; confirmPassword: string; acceptTerms: boolean;
};
const EMPTY: Form = { firstName: "", lastName: "", email: "", companyName: "", country: "", password: "", confirmPassword: "", acceptTerms: false };

const STEPS = [
  { title: "Votre compte", hint: "Email et mot de passe", fields: ["email", "password", "confirmPassword"] },
  { title: "Vous", hint: "Prénom et nom", fields: ["firstName", "lastName"] },
  { title: "Votre entreprise", hint: "Nom, pays et logo", fields: ["companyName", "country", "acceptTerms"] },
] as const;

const PILL = "h-12 rounded-full bg-muted/50 px-5";

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const { register, status } = useAuth();
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [logo, setLogo] = useState<{ file: File; preview: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status === "authenticated") router.replace("/dashboard");
  }, [status, router]);
  useEffect(() => () => { if (logo) URL.revokeObjectURL(logo.preview); }, [logo]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));

  const rules = [
    { ok: form.password.length >= 8, label: "8 caractères" },
    { ok: /[A-Z]/.test(form.password), label: "Une majuscule" },
    { ok: /\d/.test(form.password), label: "Un chiffre" },
  ];

  function pickLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return toast.error("Formats acceptés : JPEG, PNG ou WebP.");
    if (file.size > 2 * 1024 * 1024) return toast.error("Le logo doit faire moins de 2 Mo.");
    setLogo({ file, preview: URL.createObjectURL(file) });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setFormError(null);

    const parsed = registerSchema.safeParse(form);
    const flat = parsed.success ? {} : parsed.error.flatten().fieldErrors;
    const fieldsOfStep = STEPS[step].fields as readonly string[];
    const stepErrors = Object.fromEntries(
      Object.entries(flat).filter(([k]) => fieldsOfStep.includes(k)).map(([k, v]) => [k, (v as string[] | undefined)?.[0] ?? ""]),
    );
    if (Object.keys(stepErrors).length) { setErrors(stepErrors); return; }
    if (step < STEPS.length - 1) { setErrors({}); setStep(step + 1); return; }
    if (!parsed.success) {
      // Une erreur subsiste sur une étape précédente : on y retourne.
      const all = Object.fromEntries(Object.entries(flat).map(([k, v]) => [k, (v as string[] | undefined)?.[0] ?? ""]));
      setErrors(all);
      const idx = STEPS.findIndex((st) => st.fields.some((f) => f in all));
      setStep(Math.max(0, idx));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      let logoUrl: string | undefined;
      if (logo) {
        try {
          logoUrl = (await authService.uploadLogo(logo.file)).logoUrl;
        } catch (err) {
          // Le logo est facultatif : on prévient mais on n'empêche pas l'inscription.
          toast.warning(`Logo non envoyé : ${getErrorMessage(err)} Vous pourrez l’ajouter dans les paramètres.`);
        }
      }
      await register({ ...parsed.data, ...(logoUrl && { logoUrl }) });
      toast.success("Compte créé. Bienvenue !");
      router.replace("/dashboard");
    } catch (err) {
      const fe = getFieldErrors(err);
      setErrors(fe);
      const idx = STEPS.findIndex((st) => st.fields.some((f) => f in fe));
      if (idx >= 0) setStep(idx);
      setFormError(getErrorMessage(err, "Inscription impossible. Réessayez."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      mode="register"
      title="Créer un compte"
      subtitle={`Étape ${step + 1} sur ${STEPS.length} · ${STEPS[step].hint}`}
      footer={<>Déjà un compte ? <Link href="/login" className="font-medium text-primary hover:underline">Se connecter</Link></>}
    >
      {formError && (
        <div role="alert" className="mb-5 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {formError}
        </div>
      )}
      <ol className="mb-6 flex items-center gap-2" aria-label="Progression">
        {STEPS.map((st, i) => (
          <li key={st.title} className="flex flex-1 items-center gap-2" aria-current={i === step ? "step" : undefined}>
            <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors", i <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
              {i < step ? <Check className="size-3.5" aria-hidden /> : i + 1}
            </span>
            {i < STEPS.length - 1 && <span className={cn("h-0.5 flex-1 rounded-full transition-colors", i < step ? "bg-primary" : "bg-muted")} aria-hidden />}
          </li>
        ))}
      </ol>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {step === 0 && (
          <>
            <Field id="email" label="Email" error={errors.email}>
              <Input id="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" autoFocus className={PILL} value={form.email} onChange={(e) => set("email", e.target.value)} />
            </Field>
            <Field id="password" label="Mot de passe" error={errors.password}>
              <PasswordInput id="password" autoComplete="new-password" className={cn(PILL, "pr-12")} value={form.password} onChange={(e) => set("password", e.target.value)} />
              <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs">
                {rules.map((r) => (
                  <li key={r.label} className={cn("inline-flex items-center gap-1", r.ok ? "text-success" : "text-muted-foreground")}>
                    <Check className={cn("size-3", !r.ok && "opacity-30")} aria-hidden /> {r.label}
                  </li>
                ))}
              </ul>
            </Field>
            <Field id="confirmPassword" label="Confirmer le mot de passe" error={errors.confirmPassword}>
              <PasswordInput id="confirmPassword" autoComplete="new-password" className={cn(PILL, "pr-12")} value={form.confirmPassword} onChange={(e) => set("confirmPassword", e.target.value)} />
            </Field>
          </>
        )}

        {step === 1 && (
          <>
            <Field id="firstName" label="Prénom" error={errors.firstName}>
              <Input id="firstName" autoComplete="given-name" autoFocus className={PILL} value={form.firstName} onChange={(e) => set("firstName", e.target.value)} />
            </Field>
            <Field id="lastName" label="Nom" error={errors.lastName}>
              <Input id="lastName" autoComplete="family-name" className={PILL} value={form.lastName} onChange={(e) => set("lastName", e.target.value)} />
            </Field>
          </>
        )}

        {step === 2 && (
          <>
            <Field id="companyName" label="Entreprise" error={errors.companyName}>
              <Input id="companyName" autoComplete="organization" autoFocus className={PILL} value={form.companyName} onChange={(e) => set("companyName", e.target.value)} />
            </Field>
            <Field id="country" label="Pays" error={errors.country}>
              <Input id="country" list="countries" autoComplete="country-name" className={PILL} value={form.country} onChange={(e) => set("country", e.target.value)} />
              <datalist id="countries">{COUNTRIES.map((c) => <option key={c} value={c} />)}</datalist>
            </Field>
            <div className="space-y-2">
              <Label>Logo <span className="font-normal text-muted-foreground">(facultatif)</span></Label>
              <div className="flex items-center gap-3">
                <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl border bg-muted">
                  {logo ? <Image src={logo.preview} alt="Aperçu du logo" width={56} height={56} unoptimized className="size-full object-contain" /> : <ImagePlus className="size-5 text-muted-foreground" aria-hidden />}
                </div>
                <Button type="button" variant="outline" className="rounded-full" onClick={() => fileRef.current?.click()}>{logo ? "Changer" : "Ajouter un logo"}</Button>
                {logo && <Button type="button" variant="ghost" size="icon" aria-label="Retirer le logo" onClick={() => setLogo(null)}><X className="size-4" /></Button>}
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pickLogo} />
              </div>
            </div>
            <div>
              <label className="flex items-start gap-3 text-sm">
                <Checkbox checked={form.acceptTerms} onCheckedChange={(v) => set("acceptTerms", v === true)} className="mt-0.5" aria-invalid={!!errors.acceptTerms} />
                <span>J’accepte les conditions d’utilisation et la politique de confidentialité.</span>
              </label>
              {errors.acceptTerms && <p className="mt-1 text-xs text-destructive" role="alert">{errors.acceptTerms}</p>}
            </div>
          </>
        )}

        <div className="flex gap-3 pt-2">
          {step > 0 && (
            <Button type="button" variant="outline" className="h-12 rounded-full px-5" onClick={() => { setErrors({}); setStep(step - 1); }} disabled={busy} aria-label="Étape précédente">
              <ArrowLeft className="size-4" aria-hidden />
            </Button>
          )}
          <Button type="submit" className="h-12 flex-1 rounded-full bg-[linear-gradient(90deg,oklch(0.66_0.17_150),oklch(0.5_0.14_165))] text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-primary/25 hover:opacity-95" disabled={busy}>
            {busy ? <><Loader2 className="size-4 animate-spin" aria-hidden /> Création…</> : step < STEPS.length - 1 ? <>Continuer <ArrowRight className="size-4" aria-hidden /></> : "Créer mon compte"}
          </Button>
        </div>
      </form>
    </AuthShell>
  );
}
