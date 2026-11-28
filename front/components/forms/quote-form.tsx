"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createQuoteSchema, type QuoteInput } from "@/lib/validations";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Quote, Client } from "@/lib/types";
import { X, Plus, Trash2 } from "lucide-react";
import {
  useFormWizard,
  type WizardStepConfig,
  type WizardPublicState,
} from "@/lib/hooks/use-form-wizard";
import {
  WizardProgress,
  WizardStepPanel,
} from "@/components/forms/form-wizard";

interface QuoteFormProps {
  onSubmit: (data: QuoteInput) => Promise<void>;
  clients: Client[];
  defaultValues?: Partial<Quote>;
  isLoading?: boolean;
  formId?: string;
  onWizardStateChange?: (state: WizardPublicState<QuoteInput>) => void;
}

export interface QuoteFormHandle {
  goNext: () => Promise<boolean>;
  goBack: () => void;
}

const QUOTE_STEPS: WizardStepConfig<QuoteInput>[] = [
  {
    id: "client-currency",
    title: "Client et devise",
    description: "Pour qui est ce devis, et dans quelle devise",
    fields: ["clientId", "currency"],
  },
  {
    id: "subject-validity",
    title: "Objet et validité",
    description: "Ce que couvre le devis et sa durée de validité",
    fields: ["subject", "validUntil"],
  },
  {
    id: "line-items",
    title: "Prestations",
    description: "Ajoutez chaque prestation, sa quantité et son prix unitaire",
    fields: ["lineItems"],
  },
  {
    id: "tax-discount",
    title: "Taxe et remise",
    description: "Appliquez une taxe et/ou une remise à ce devis",
    fields: ["taxRate", "discountType", "discountValue"],
  },
  {
    id: "notes-terms",
    title: "Notes et conditions",
    description: "Notes ou conditions de paiement éventuelles",
    fields: ["notes", "terms"],
  },
];

export const QuoteForm = forwardRef<QuoteFormHandle, QuoteFormProps>(
  function QuoteForm(
    {
      onSubmit,
      clients,
      defaultValues,
      isLoading = false,
      formId,
      onWizardStateChange,
    },
    ref,
  ) {
    const initialValues = useMemo<QuoteInput>(
      () => ({
        clientId: defaultValues?.clientId ?? "",
        currency: defaultValues?.currency ?? "XOF",
        subject: defaultValues?.subject ?? "",
        notes: defaultValues?.notes ?? "",
        terms: defaultValues?.terms ?? "",
        taxRate:
          defaultValues?.taxRate != null
            ? Number(defaultValues.taxRate)
            : undefined,
        taxLabel: defaultValues?.taxLabel ?? "",
        discountType: defaultValues?.discountType ?? undefined,
        discountValue:
          defaultValues?.discountValue != null
            ? Number(defaultValues.discountValue)
            : undefined,
        validUntil: defaultValues?.validUntil
          ? new Date(defaultValues.validUntil)
          : undefined,
        lineItems: defaultValues?.lineItems?.length
          ? defaultValues.lineItems.map((item) => ({
              description: item.description,
              quantity: Number(item.quantity),
              unitPrice: Number(item.unitPrice),
              unit: item.unit ?? "",
              taxRate: item.taxRate != null ? Number(item.taxRate) : undefined,
              taxLabel: item.taxLabel ?? "",
              position: item.position ?? 0,
            }))
          : [{ description: "", quantity: 1, unitPrice: 0, position: 0 }],
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [JSON.stringify(defaultValues ?? {})],
    );

    const form = useForm<QuoteInput>({
      resolver: zodResolver(createQuoteSchema),
      defaultValues: initialValues,
    });

    const { fields, append, remove } = useFieldArray({
      control: form.control,
      name: "lineItems",
    });

    const wizard = useFormWizard<QuoteInput>({
      form,
      steps: QUOTE_STEPS,
      initialValues,
      isEditMode: Boolean(defaultValues),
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
        isEditMode: Boolean(defaultValues),
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
      wizard.currentStep,
      wizard.totalSteps,
      wizard.isFirstStep,
      wizard.isLastStep,
      wizard.canSubmit,
    ]);

    const stepId = wizard.currentStepConfig.id;

    return (
      <Form {...form}>
        <form id={formId} onSubmit={form.handleSubmit(onSubmit)}>
          <WizardProgress
            currentStep={wizard.currentStep}
            totalSteps={wizard.totalSteps}
            title={wizard.currentStepConfig.title}
            description={wizard.currentStepConfig.description}
          />

          <WizardStepPanel key={stepId}>
            {stepId === "client-currency" && (
              <div className="grid grid-cols-1 gap-4">
                <FormField
                  control={form.control}
                  name="clientId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Choisir un client" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {clients.map((client) => (
                            <SelectItem key={client.id} value={client.id}>
                              {client.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="currency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Devise</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Choisir la devise" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="XOF">XOF</SelectItem>
                          <SelectItem value="EUR">EUR</SelectItem>
                          <SelectItem value="USD">USD</SelectItem>
                          <SelectItem value="GBP">GBP</SelectItem>
                          <SelectItem value="CAD">CAD</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {stepId === "subject-validity" && (
              <div className="grid grid-cols-1 gap-4">
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Objet</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Développement web"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="validUntil"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valable jusqu’au</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          value={
                            field.value
                              ? new Date(field.value)
                                  .toISOString()
                                  .split("T")[0]
                              : ""
                          }
                          onChange={(e) =>
                            field.onChange(
                              e.target.value
                                ? new Date(e.target.value)
                                : undefined,
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {stepId === "line-items" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Prestations</label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      append({
                        description: "",
                        quantity: 1,
                        unitPrice: 0,
                        position: fields.length,
                      })
                    }
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter une ligne
                  </Button>
                </div>

                {/* ── Desktop — grille compacte 12 colonnes ── */}
                <div className="hidden md:block space-y-3">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="grid grid-cols-12 gap-2 items-end"
                    >
                      <FormField
                        control={form.control}
                        name={`lineItems.${index}.description`}
                        render={({ field }) => (
                          <FormItem className="col-span-5">
                            <FormLabel className={index !== 0 ? "sr-only" : ""}>
                              Description
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Description de la prestation"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`lineItems.${index}.quantity`}
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel className={index !== 0 ? "sr-only" : ""}>
                              Qté
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="1"
                                min="0"
                                step="0.01"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(parseFloat(e.target.value))
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`lineItems.${index}.unitPrice`}
                        render={({ field }) => (
                          <FormItem className="col-span-3">
                            <FormLabel className={index !== 0 ? "sr-only" : ""}>
                              Prix unitaire
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="0"
                                min="0"
                                step="0.01"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(parseFloat(e.target.value))
                                }
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="col-span-2 flex justify-end">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => remove(index)}
                          disabled={fields.length === 1}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* ── Mobile — carte empilée par ligne ── */}
                <div className="md:hidden space-y-3">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="rounded-2xl p-3.5 space-y-3"
                      style={{
                        background: "var(--muted)",
                        border: "1px solid var(--border)",
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-muted-foreground">
                          Item {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          disabled={fields.length === 1}
                          className="w-7 h-7 rounded-lg flex items-center justify-center transition-all disabled:opacity-30"
                          style={{ background: "color-mix(in oklab, var(--destructive) 12%, transparent)", color: "var(--destructive)" }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <FormField
                        control={form.control}
                        name={`lineItems.${index}.description`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Description de la prestation"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-2 gap-3">
                        <FormField
                          control={form.control}
                          name={`lineItems.${index}.quantity`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Qté</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  inputMode="decimal"
                                  placeholder="1"
                                  min="0"
                                  step="0.01"
                                  {...field}
                                  onChange={(e) =>
                                    field.onChange(parseFloat(e.target.value))
                                  }
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`lineItems.${index}.unitPrice`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Prix unitaire</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  inputMode="decimal"
                                  placeholder="0"
                                  min="0"
                                  step="0.01"
                                  {...field}
                                  onChange={(e) =>
                                    field.onChange(parseFloat(e.target.value))
                                  }
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {stepId === "tax-discount" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="taxRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Taux de taxe (%)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          inputMode="decimal"
                          placeholder="18"
                          min="0"
                          max="100"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value
                                ? parseFloat(e.target.value)
                                : undefined,
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="discountType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type de remise</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value ?? ""}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Aucun" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="PERCENT">Pourcentage (%)</SelectItem>
                          <SelectItem value="FIXED">Montant fixe</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="discountValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valeur de la remise</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          inputMode="decimal"
                          placeholder="0"
                          min="0"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value
                                ? parseFloat(e.target.value)
                                : undefined,
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {stepId === "notes-terms" && (
              <div className="grid grid-cols-1 gap-4">
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Notes complémentaires…"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="terms"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Conditions générales</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Conditions de paiement…" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}
          </WizardStepPanel>
        </form>
      </Form>
    );
  },
);
