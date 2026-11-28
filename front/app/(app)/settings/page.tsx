"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import { Building2, Check, Download, Globe, ImagePlus, KeyRound, Loader2, Lock, Mail, MapPin, Monitor, Moon, Pencil, Phone, ShieldCheck, Smartphone, Sun, Trash2, UserRound, FileText, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/app/page-header";
import { PasswordInput } from "@/components/auth/password-input";
import { IOSInstallSheet } from "@/components/pwa/install-prompt";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar } from "@/components/layout/user-menu";
import { DetailDialog } from "@/components/app/detail-dialog";
import { SolidIcon } from "@/components/app/kit";
import { useAuthStore } from "@/lib/stores/auth.store";
import { authService } from "@/lib/api/services/auth.service";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";
import { useAuth } from "@/lib/hooks/use-auth";
import { useInstall } from "@/lib/hooks/use-install";
import { clearPersistedQueries } from "@/lib/pwa/query-persist";
import { COUNTRIES } from "@/lib/countries";
import { changePasswordSchema } from "@/lib/validations/auth";
import { cn } from "@/lib/utils";
import type { User } from "@/lib/types";

function Section({ title, description, action, children }: { title: string; description?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="surface overflow-hidden">
      <header className="flex items-start justify-between gap-3 border-b px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </header>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
    </div>
  );
}

type ProfileKey = "firstName" | "lastName" | "companyName" | "phone" | "address" | "city" | "postalCode" | "country" | "taxId" | "taxIdLabel" | "vatNumber";

interface FieldDef { key: ProfileKey; label: string; icon: LucideIcon; input?: React.ComponentProps<typeof Input>; hint?: string; countries?: boolean }

/** Formulaire d'un groupe de champs, monté seulement quand la fenêtre est ouverte (valeurs toujours à jour). */
function GroupForm({ user, fields, onDone }: { user: User; fields: FieldDef[]; onDone: () => void }) {
  const { updateProfile } = useAuth();
  const [values, setValues] = useState<Record<string, string>>(
    () => Object.fromEntries(fields.map((f) => [f.key, (user[f.key] as string | null) ?? ""])),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const dirty = fields.some((f) => values[f.key] !== ((user[f.key] as string | null) ?? ""));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      // Seuls les champs renseignés sont envoyés (le back valide chaque champ s'il est présent).
      const payload = Object.fromEntries(fields.filter((f) => values[f.key].trim() !== "").map((f) => [f.key, values[f.key].trim()]));
      await updateProfile(payload as Partial<User>);
      toast.success("Informations enregistrées");
      onDone();
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form id="group-form" onSubmit={save} className="space-y-4">
      {fields.map((f) => (
        <Field key={f.key} id={f.key} label={f.label} error={errors[f.key]} hint={f.hint}>
          <Input
            id={f.key} className="h-11" value={values[f.key]} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
            list={f.countries ? "countries-settings" : undefined} {...f.input}
          />
          {f.countries && <datalist id="countries-settings">{COUNTRIES.map((c) => <option key={c} value={c} />)}</datalist>}
        </Field>
      ))}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onDone}>Annuler</Button>
        <Button type="submit" disabled={!dirty || busy} className="min-w-32">
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" aria-hidden />} Enregistrer
        </Button>
      </div>
    </form>
  );
}

function InfoRow({ icon: Icon, label, value, locked }: { icon: LucideIcon; label: string; value?: string | null; locked?: boolean }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={cn("truncate text-sm", value ? "font-medium" : "text-muted-foreground")}>{value || "Non renseigné"}</p>
      </div>
      {locked && <Lock className="size-3.5 text-muted-foreground" aria-label="Non modifiable" />}
    </div>
  );
}

/** Carte de lecture avec un crayon : le formulaire n'apparaît qu'au clic. */
function InfoGroup({ user, title, description, fields, readOnly = [] }: {
  user: User; title: string; description?: string; fields: FieldDef[]; readOnly?: { icon: LucideIcon; label: string; value: string }[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <Section
      title={title}
      description={description}
      action={
        <Button variant="outline" size="sm" className="rounded-full" onClick={() => setOpen(true)} aria-label={`Modifier : ${title}`}>
          <Pencil className="size-3.5" aria-hidden /> Modifier
        </Button>
      }
    >
      <div className="-my-3 divide-y">
        {fields.map((f) => <InfoRow key={f.key} icon={f.icon} label={f.label} value={user[f.key] as string | null} />)}
        {readOnly.map((r) => <InfoRow key={r.label} icon={r.icon} label={r.label} value={r.value} locked />)}
      </div>
      <DetailDialog open={open} onOpenChange={setOpen} title={title} subtitle="Modifier ces informations">
        {open && <GroupForm user={user} fields={fields} onDone={() => setOpen(false)} />}
      </DetailDialog>
    </Section>
  );
}

function ProfileSection({ user }: { user: User }) {
  return (
    <div className="space-y-6">
      <section className="surface flex items-center gap-4 p-5 sm:p-6">
        <Avatar name={`${user.firstName} ${user.lastName}`} className="size-16 text-xl" />
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-semibold">{user.firstName} {user.lastName}</p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          <p className="truncate text-xs text-muted-foreground">{user.companyName}</p>
        </div>
      </section>
      <div className="grid gap-6 xl:grid-cols-2">
        <InfoGroup
          user={user} title="Identité" description="Votre nom tel qu’il apparaît dans l’application."
          fields={[
            { key: "firstName", label: "Prénom", icon: UserRound, input: { autoComplete: "given-name" } },
            { key: "lastName", label: "Nom", icon: UserRound, input: { autoComplete: "family-name" } },
          ]}
        />
        <InfoGroup
          user={user} title="Contact" description="Comment on peut vous joindre."
          fields={[{ key: "phone", label: "Téléphone", icon: Phone, input: { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "+229 01 23 45 67" } }]}
          readOnly={[{ icon: Mail, label: "Email de connexion", value: user.email }]}
        />
      </div>
    </div>
  );
}

function CompanySection({ user }: { user: User }) {
  const [logoBusy, setLogoBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return toast.error("Formats acceptés : JPEG, PNG ou WebP.");
    if (file.size > 2 * 1024 * 1024) return toast.error("Le logo doit faire moins de 2 Mo.");
    setLogoBusy(true);
    try {
      // Le back renvoie l'utilisateur à jour : on le range directement dans le store.
      const { user: updated } = await authService.uploadLogoAuthenticated(file);
      useAuthStore.getState().setUser(updated);
      toast.success("Logo mis à jour");
    } catch (err) {
      toast.error(getErrorMessage(err, "Le logo n’a pas pu être envoyé."));
    } finally {
      setLogoBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="surface flex flex-wrap items-center gap-5 p-5 sm:p-6">
        <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl border bg-white">
          {user.logoUrl ? <Image src={user.logoUrl} alt="Logo" width={80} height={80} unoptimized className="size-full object-contain" /> : <ImagePlus className="size-7 text-muted-foreground" aria-hidden />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg font-semibold">{user.companyName}</p>
          <p className="text-sm text-muted-foreground">Le logo apparaît sur vos devis, contrats, factures et reçus. JPEG, PNG ou WebP, 2 Mo maximum.</p>
        </div>
        <Button type="button" variant="outline" className="rounded-full" onClick={() => fileRef.current?.click()} disabled={logoBusy}>
          {logoBusy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Pencil className="size-3.5" aria-hidden />} {user.logoUrl ? "Changer le logo" : "Ajouter un logo"}
        </Button>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onLogo} />
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <InfoGroup
          user={user} title="Société" description="Identité de votre entreprise."
          fields={[
            { key: "companyName", label: "Entreprise", icon: Building2, input: { autoComplete: "organization" } },
            { key: "country", label: "Pays", icon: Globe, countries: true },
          ]}
        />
        <InfoGroup
          user={user} title="Adresse" description="Affichée sur vos documents."
          fields={[
            { key: "address", label: "Adresse", icon: MapPin, input: { autoComplete: "street-address" } },
            { key: "city", label: "Ville", icon: MapPin, input: { autoComplete: "address-level2" } },
            { key: "postalCode", label: "Code postal", icon: MapPin, input: { autoComplete: "postal-code" } },
          ]}
        />
        <InfoGroup
          user={user} title="Informations fiscales" description="IFU, NIF, TVA… selon votre pays."
          fields={[
            { key: "taxIdLabel", label: "Intitulé fiscal", icon: FileText, input: { placeholder: "IFU, NIF, SIRET…" } },
            { key: "taxId", label: "Numéro fiscal", icon: FileText },
            { key: "vatNumber", label: "Numéro de TVA", icon: FileText },
          ]}
        />
      </div>
    </div>
  );
}

function SecuritySection() {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = changePasswordSchema.safeParse(v);
    if (!parsed.success) {
      const f = parsed.error.flatten().fieldErrors;
      return setErrors(Object.fromEntries(Object.entries(f).map(([k, m]) => [k, m?.[0] ?? ""])));
    }
    setErrors({});
    setBusy(true);
    try {
      await authService.changePassword(v.currentPassword, v.newPassword, v.confirmPassword);
      toast.success("Mot de passe modifié");
      setV({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setOpen(false);
    } catch (err) {
      const message = getErrorMessage(err);
      setErrors({ currentPassword: message });
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Section title="Sécurité" description="Protégez l’accès à votre compte.">
      <div className="flex items-center gap-4">
        <SolidIcon icon={KeyRound} tone="primary" />
        <div className="min-w-0 flex-1">
          <p className="font-medium">Mot de passe</p>
          <p className="text-sm tracking-widest text-muted-foreground" aria-label="Masqué">••••••••••</p>
        </div>
        <Button variant="outline" size="sm" className="rounded-full" onClick={() => setOpen(true)}>
          <Pencil className="size-3.5" aria-hidden /> Modifier
        </Button>
      </div>
      <DetailDialog
        open={open}
        onOpenChange={(o) => { setOpen(o); if (!o) { setErrors({}); setV({ currentPassword: "", newPassword: "", confirmPassword: "" }); } }}
        title="Changer le mot de passe"
        subtitle="Au moins 8 caractères, une majuscule et un chiffre."
      >
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field id="current" label="Mot de passe actuel" error={errors.currentPassword}>
            <PasswordInput id="current" autoComplete="current-password" value={v.currentPassword} onChange={(e) => setV({ ...v, currentPassword: e.target.value })} />
          </Field>
          <Field id="new" label="Nouveau mot de passe" error={errors.newPassword}>
            <PasswordInput id="new" autoComplete="new-password" value={v.newPassword} onChange={(e) => setV({ ...v, newPassword: e.target.value })} />
          </Field>
          <Field id="confirm" label="Confirmation" error={errors.confirmPassword}>
            <PasswordInput id="confirm" autoComplete="new-password" value={v.confirmPassword} onChange={(e) => setV({ ...v, confirmPassword: e.target.value })} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
            <Button type="submit" disabled={busy} className="min-w-40">
              {busy && <Loader2 className="size-4 animate-spin" aria-hidden />} Changer
            </Button>
          </div>
        </form>
      </DetailDialog>
    </Section>
  );
}

function AppSection() {
  const { theme, setTheme } = useTheme();
  const qc = useQueryClient();
  const { canPrompt, needsIOSInstructions, isInstalled, promptInstall } = useInstall();
  const [iosOpen, setIosOpen] = useState(false);
  const themes = [
    { value: "light", label: "Clair", icon: Sun },
    { value: "dark", label: "Sombre", icon: Moon },
    { value: "system", label: "Auto", icon: Monitor },
  ];

  return (
    <Section title="Application" description="Apparence, installation et données enregistrées sur cet appareil.">
      <div className="space-y-6">
        <div>
          <p className="mb-2 text-sm font-medium">Thème</p>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Thème">
            {themes.map(({ value, label, icon: Icon }) => (
              <button
                key={value} role="radio" aria-checked={theme === value} onClick={() => setTheme(value)}
                className={cn("flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-medium", theme === value ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground")}
              >
                <Icon className="size-4" aria-hidden /> {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
          <div>
            <p className="text-sm font-medium">Installer l’application</p>
            <p className="text-sm text-muted-foreground">
              {isInstalled ? "Déjà installée sur cet appareil." : canPrompt || needsIOSInstructions ? "Accès direct depuis votre écran d’accueil ou votre bureau." : "Disponible depuis le menu de votre navigateur (« Installer » ou « Ajouter à l’écran d’accueil »)."}
            </p>
          </div>
          {!isInstalled && (canPrompt || needsIOSInstructions) && (
            <Button onClick={async () => (canPrompt ? promptInstall() : setIosOpen(true))}><Download className="size-4" aria-hidden /> Installer</Button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
          <div>
            <p className="text-sm font-medium">Données hors ligne</p>
            <p className="text-sm text-muted-foreground">Vos dernières listes sont conservées sur cet appareil pour être consultées sans connexion.</p>
          </div>
          <Button
            variant="outline"
            onClick={async () => { qc.clear(); await clearPersistedQueries(); toast.success("Données locales supprimées"); }}
          >
            <Trash2 className="size-4" aria-hidden /> Vider
          </Button>
        </div>
      </div>
      <IOSInstallSheet open={iosOpen} onOpenChange={setIosOpen} />
    </Section>
  );
}

const TABS = [
  { value: "profile", label: "Profil", icon: UserRound },
  { value: "company", label: "Entreprise", icon: Building2 },
  { value: "security", label: "Sécurité", icon: ShieldCheck },
  { value: "app", label: "Application", icon: Smartphone },
] as const;

export default function SettingsPage() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <>
      <PageHeader title="Paramètres" description="Votre profil, votre entreprise, votre sécurité et l’application." />
      <Tabs defaultValue="profile" orientation="vertical" className="gap-6 lg:flex-row lg:items-start">
        <TabsList className="-mx-4 h-auto w-auto max-w-[100vw] justify-start gap-1 overflow-x-auto rounded-none bg-transparent p-0 px-4 sm:mx-0 sm:px-0 lg:sticky lg:top-24 lg:mx-0 lg:w-60 lg:shrink-0 lg:flex-col lg:items-stretch lg:overflow-visible lg:rounded-2xl lg:border lg:bg-card lg:p-2 lg:shadow-[var(--shadow-card)]">
          {TABS.map(({ value, label, icon: Icon }) => (
            <TabsTrigger
              key={value}
              value={value}
              className="h-10 flex-none justify-start gap-2.5 rounded-full border bg-card px-4 text-muted-foreground data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm dark:data-[state=active]:border-primary dark:data-[state=active]:bg-primary dark:data-[state=active]:text-primary-foreground lg:rounded-xl lg:border-transparent lg:bg-transparent"
            >
              <Icon aria-hidden /> {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="min-w-0 flex-1">
          <TabsContent value="profile"><ProfileSection user={user} /></TabsContent>
          <TabsContent value="company"><CompanySection user={user} /></TabsContent>
          <TabsContent value="security"><SecuritySection /></TabsContent>
          <TabsContent value="app"><AppSection /></TabsContent>
        </div>
      </Tabs>
    </>
  );
}
