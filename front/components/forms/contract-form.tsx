"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from "react";
import { useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { quotesService } from "@/lib/api/services/quotes.service";
import { Quote, Contract } from "@/lib/types";
import { Plus, X } from "lucide-react";
import {
  useFormWizard,
  type WizardStepConfig,
  type WizardPublicState,
} from "@/lib/hooks/use-form-wizard";
import {
  WizardProgress,
  WizardStepPanel,
} from "@/components/forms/form-wizard";

// ── Validation schema (mirrors backend DTO) ────────────────────────────────
const contractSchema = z
  .object({
    quoteId: z.string().uuid("Devis invalide."),
    title: z.string().min(2, "2 caractères minimum").max(200).trim(),
    description: z.string().max(2000).trim().optional(),
    content: z.string().max(10000).trim().optional(),
    terms: z.string().max(500).trim().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    currency: z.string().default("XOF"),
    depositAmount: z.coerce.number().min(0).optional(),
    balanceAmount: z.coerce.number().min(0).optional(),
    deliveryDelay: z.string().max(100).trim().optional(),
    deliverables: z.array(z.string().trim()).optional(),
    issuedAt: z.string().max(200).trim().optional(),
    maintenanceDuration: z.string().max(100).trim().optional(),
    maintenanceTerms: z.string().max(500).trim().optional(),
    portfolioRight: z.boolean().default(true),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.endDate) > new Date(data.startDate);
      }
      return true;
    },
    { message: "La date de fin doit être après la date de début.", path: ["endDate"] },
  );

export type ContractInput = z.infer<typeof contractSchema>;

interface ContractFormProps {
  onSubmit: (data: ContractInput) => Promise<void>;
  defaultValues?: Partial<Contract>;
  isLoading?: boolean;
  formId?: string;
  onWizardStateChange?: (state: WizardPublicState<ContractInput>) => void;
}

export interface ContractFormHandle {
  goNext: () => Promise<boolean>;
  goBack: () => void;
}

// ── Steps depend on edit mode: the "quote" step only exists at creation ────
function getContractSteps(isEdit: boolean): WizardStepConfig<ContractInput>[] {
  const steps: WizardStepConfig<ContractInput>[] = [];

  if (!isEdit) {
    steps.push({
      id: "quote",
      title: "Devis lié",
      description: "Choisissez le devis accepté sur lequel repose ce contrat",
      fields: ["quoteId"],
    });
  }

  steps.push(
    {
      id: "general",
      title: "Informations générales",
      description: "Titre et courte description du contrat",
      fields: ["title", "description"],
    },
    {
      id: "dates",
      title: "Dates du contrat",
      description: "Début et fin du contrat",
      fields: ["startDate", "endDate"],
    },
    {
      id: "payment",
      title: "Paiement",
      description: "Devise, acompte et solde",
      fields: ["currency", "depositAmount", "balanceAmount"],
    },
    {
      id: "deliverables",
      title: "Livrables et maintenance",
      description: "Ce qui sera livré et les conditions de maintenance",
      fields: [
        "deliveryDelay",
        "issuedAt",
        "deliverables",
        "maintenanceDuration",
        "maintenanceTerms",
      ],
    },
    {
      id: "content-rights",
      title: "Contenu et droits",
      description: "Texte du contrat, conditions et droits d’usage du portfolio",
      fields: ["content", "terms", "portfolioRight"],
    },
  );

  return steps;
}

// ── Styled field wrapper ───────────────────────────────────────────────────
function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
        {label}
      </label>
      {children}
      {error && (
        <p className="text-xs font-medium" style={{ color: "var(--destructive)" }}>
          {error}
        </p>
      )}
    </div>
  );
}

const inputStyle = {
  background: "white",
  border: "1.5px solid var(--border)",
  borderRadius: "12px",
  boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
};

function StyledInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full h-11 md:h-10 px-4 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all duration-200 rounded-xl"
      style={inputStyle}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = "var(--primary)";
        e.currentTarget.style.boxShadow = "0 0 0 3px color-mix(in oklab, var(--primary) 18%, transparent)";
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.04)";
      }}
    />
  );
}

function StyledTextarea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement>,
) {
  return (
    <textarea
      {...props}
      className="w-full px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all duration-200 rounded-xl resize-none"
      style={inputStyle}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = "var(--primary)";
        e.currentTarget.style.boxShadow = "0 0 0 3px color-mix(in oklab, var(--primary) 18%, transparent)";
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.04)";
      }}
    />
  );
}

// ── Main form ──────────────────────────────────────────────────────────────
export const ContractForm = forwardRef<ContractFormHandle, ContractFormProps>(
  function ContractForm(
    { onSubmit, defaultValues, isLoading = false, formId, onWizardStateChange },
    ref,
  ) {
    const [deliverableInput, setDeliverableInput] = useState("");
    const isEdit = Boolean(defaultValues?.id);

    const { data: quotes } = useQuery({
      queryKey: ["quotes", { status: "ACCEPTED" }],
      queryFn: () => quotesService.getQuotes({ status: "ACCEPTED" } as any),
    });
    const acceptedQuotes = (quotes?.data || []) as Quote[];

    const initialValues = useMemo<ContractInput>(
      () => ({
        quoteId: defaultValues?.quoteId ?? "",
        title: defaultValues?.title ?? "",
        description: defaultValues?.description ?? "",
        content: defaultValues?.content ?? "",
        terms: defaultValues?.terms ?? "",
        startDate: defaultValues?.startDate
          ? new Date(defaultValues.startDate).toISOString().split("T")[0]
          : "",
        endDate: defaultValues?.endDate
          ? new Date(defaultValues.endDate).toISOString().split("T")[0]
          : "",
        currency: defaultValues?.currency ?? "XOF",
        depositAmount: defaultValues?.depositAmount ?? undefined,
        balanceAmount: defaultValues?.balanceAmount ?? undefined,
        deliveryDelay: defaultValues?.deliveryDelay ?? "",
        deliverables: defaultValues?.deliverables ?? [],
        issuedAt: defaultValues?.issuedAt ?? "",
        maintenanceDuration: defaultValues?.maintenanceDuration ?? "",
        maintenanceTerms: defaultValues?.maintenanceTerms ?? "",
        portfolioRight: defaultValues?.portfolioRight ?? true,
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [JSON.stringify(defaultValues ?? {})],
    );

    const {
      register,
      handleSubmit,
      watch,
      setValue,
      trigger,
      formState: { errors },
    } = useForm<ContractInput>({
      resolver: zodResolver(contractSchema),
      defaultValues: initialValues,
    });

    const steps = useMemo(() => getContractSteps(isEdit), [isEdit]);

    const wizard = useFormWizard<ContractInput>({
      form: { trigger, watch }, // le hook n'a besoin que de trigger()/watch() en pratique
      steps,
      initialValues,
      isEditMode: isEdit,
    });

    useImperativeHandle(
      ref,
      () => ({ goNext: wizard.goNext, goBack: wizard.goBack }),
      [wizard.goNext, wizard.goBack],
    );

    useEffect(() => {
      onWizardStateChange?.({
        currentStep: wizard.currentStep,
        totalSteps: wizard.totalSteps,
        currentStepConfig: wizard.currentStepConfig,
        isFirstStep: wizard.isFirstStep,
        isLastStep: wizard.isLastStep,
        canSubmit: wizard.canSubmit,
        isEditMode: isEdit,
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
      wizard.currentStep,
      wizard.totalSteps,
      wizard.isFirstStep,
      wizard.isLastStep,
      wizard.canSubmit,
    ]);

    const deliverables = watch("deliverables") ?? [];
    const portfolioRight = watch("portfolioRight");
    const stepId = wizard.currentStepConfig.id;

    const addDeliverable = () => {
      const val = deliverableInput.trim();
      if (!val) return;
      setValue("deliverables", [...deliverables, val]);
      setDeliverableInput("");
    };

    const removeDeliverable = (idx: number) => {
      setValue(
        "deliverables",
        deliverables.filter((_, i) => i !== idx),
      );
    };

    return (
      <form id={formId} onSubmit={handleSubmit(onSubmit)}>
        <WizardProgress
          currentStep={wizard.currentStep}
          totalSteps={wizard.totalSteps}
          title={wizard.currentStepConfig.title}
          description={wizard.currentStepConfig.description}
        />

        <WizardStepPanel key={stepId}>
          {stepId === "quote" && (
            <Field
              label="Devis (acceptés uniquement)"
              error={errors.quoteId?.message}
            >
              <select
                {...register("quoteId")}
                className="w-full h-11 md:h-10 px-4 text-sm text-foreground outline-none transition-all duration-200 rounded-xl appearance-none"
                style={inputStyle}
              >
                <option value="">Choisir un devis accepté</option>
                {acceptedQuotes.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.quoteNumber} — {q.client?.name}
                  </option>
                ))}
              </select>
            </Field>
          )}

          {stepId === "general" && (
            <div className="space-y-5">
              <Field label="Titre" error={errors.title?.message}>
                <StyledInput
                  {...register("title")}
                  placeholder="ex. Contrat de développement web"
                />
              </Field>
              <Field label="Description" error={errors.description?.message}>
                <StyledTextarea
                  {...register("description")}
                  rows={3}
                  placeholder="Résumé du contrat…"
                />
              </Field>
            </div>
          )}

          {stepId === "dates" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Date de début" error={errors.startDate?.message}>
                <StyledInput type="date" {...register("startDate")} />
              </Field>
              <Field label="Date de fin" error={errors.endDate?.message}>
                <StyledInput type="date" {...register("endDate")} />
              </Field>
            </div>
          )}

          {stepId === "payment" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Devise" error={errors.currency?.message}>
                <StyledInput {...register("currency")} placeholder="XOF" />
              </Field>
              <Field
                label="Montant de l’acompte"
                error={errors.depositAmount?.message}
              >
                <StyledInput
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  {...register("depositAmount")}
                  placeholder="0"
                />
              </Field>
              <Field
                label="Solde à payer"
                error={errors.balanceAmount?.message}
              >
                <StyledInput
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  {...register("balanceAmount")}
                  placeholder="0"
                />
              </Field>
            </div>
          )}

          {stepId === "deliverables" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Délai de livraison"
                  error={errors.deliveryDelay?.message}
                >
                  <StyledInput
                    {...register("deliveryDelay")}
                    placeholder="ex. 30 jours"
                  />
                </Field>
                <Field label="Fait à" error={errors.issuedAt?.message}>
                  <StyledInput
                    {...register("issuedAt")}
                    placeholder="ex. À la signature"
                  />
                </Field>
              </div>

              <Field label="Liste des livrables" error={undefined}>
                <div className="flex gap-2">
                  <StyledInput
                    value={deliverableInput}
                    onChange={(e) => setDeliverableInput(e.target.value)}
                    placeholder="Ajouter un livrable…"
                    onKeyDown={(e) => {
                      if (e.key === "Saisir") {
                        e.preventDefault();
                        addDeliverable();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={addDeliverable}
                    className="w-11 h-11 md:w-10 md:h-10 rounded-xl flex items-center justify-center shrink-0 transition-all hover:opacity-80 active:scale-95"
                    style={{ background: "var(--primary)", color: "white" }}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {deliverables.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {deliverables.map((d, i) => (
                      <span
                        key={i}
                        className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full"
                        style={{ background: "color-mix(in oklab, var(--primary) 10%, transparent)", color: "var(--primary)" }}
                      >
                        {d}
                        <button
                          type="button"
                          onClick={() => removeDeliverable(i)}
                          className="hover:opacity-60"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Durée de maintenance"
                  error={errors.maintenanceDuration?.message}
                >
                  <StyledInput
                    {...register("maintenanceDuration")}
                    placeholder="ex. 12 mois"
                  />
                </Field>
                <Field
                  label="Conditions de maintenance"
                  error={errors.maintenanceTerms?.message}
                >
                  <StyledInput
                    {...register("maintenanceTerms")}
                    placeholder="ex. Corrections de bugs incluses"
                  />
                </Field>
              </div>
            </div>
          )}

          {stepId === "content-rights" && (
            <div className="space-y-5">
              <Field label="Contenu du contrat" error={errors.content?.message}>
                <StyledTextarea
                  {...register("content")}
                  rows={5}
                  placeholder="Contenu détaillé du contrat…"
                />
              </Field>
              <Field label="Conditions générales" error={errors.terms?.message}>
                <StyledTextarea
                  {...register("terms")}
                  rows={4}
                  placeholder="Conditions de paiement, pénalités, annulation…"
                />
              </Field>

              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative shrink-0">
                  <input
                    type="checkbox"
                    className="sr-only"
                    {...register("portfolioRight")}
                  />
                  <div
                    className="w-10 h-6 rounded-full transition-all duration-200"
                    style={{
                      background: portfolioRight ? "var(--primary)" : "var(--border)",
                    }}
                  >
                    <div
                      className="w-4 h-4 bg-card rounded-full absolute top-1 transition-all duration-200 shadow-sm"
                      style={{ left: portfolioRight ? "22px" : "4px" }}
                    />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Droit de portfolio
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Autoriser l’utilisation de ce projet dans votre portfolio
                  </p>
                </div>
              </label>
            </div>
          )}
        </WizardStepPanel>
      </form>
    );
  },
);
