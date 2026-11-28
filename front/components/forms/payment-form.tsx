"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { paymentSchema, type PaymentInput } from "@/lib/validations";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Payment } from "@/lib/types";
import {
  useFormWizard,
  type WizardStepConfig,
  type WizardPublicState,
} from "@/lib/hooks/use-form-wizard";
import {
  WizardProgress,
  WizardStepPanel,
} from "@/components/forms/form-wizard";

interface PaymentFormProps {
  onSubmit: (data: PaymentInput) => Promise<void>;
  invoiceId: string;
  defaultValues?: Partial<Payment>;
  isLoading?: boolean;
  formId?: string;
  onWizardStateChange?: (state: WizardPublicState<PaymentInput>) => void;
}

export interface PaymentFormHandle {
  goNext: () => Promise<boolean>;
  goBack: () => void;
}

const PAYMENT_STEPS: WizardStepConfig<PaymentInput>[] = [
  {
    id: "type-method",
    title: "Type de paiement",
    description: "Acompte ou paiement ordinaire, et par quel moyen ?",
    fields: ["type", "method"],
  },
  {
    id: "amount",
    title: "Montant",
    description: "Devise, montant et date du paiement",
    fields: ["currency", "amount", "paidAt"],
  },
  {
    id: "reference-notes",
    title: "Référence et notes",
    description: "Numéro de référence et notes éventuelles",
    fields: ["reference", "notes"],
  },
];

export const PaymentForm = forwardRef<PaymentFormHandle, PaymentFormProps>(
  function PaymentForm(
    {
      onSubmit,
      invoiceId,
      defaultValues,
      isLoading = false,
      formId,
      onWizardStateChange,
    },
    ref,
  ) {
    const initialValues = useMemo<PaymentInput>(
      () => ({
        invoiceId: invoiceId,
        type: defaultValues?.type ?? "PAYMENT",
        method: defaultValues?.method ?? undefined,
        currency: defaultValues?.currency ?? "XOF",
        amount: defaultValues?.amount ?? 0,
        paidAt: defaultValues?.paidAt
          ? new Date(defaultValues.paidAt).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0],
        reference: defaultValues?.reference ?? "",
        notes: defaultValues?.notes ?? "",
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [invoiceId, JSON.stringify(defaultValues ?? {})],
    );

    const form = useForm<PaymentInput>({
      resolver: zodResolver(paymentSchema) as any,
      defaultValues: initialValues,
    });

    const wizard = useFormWizard<PaymentInput>({
      form,
      steps: PAYMENT_STEPS,
      initialValues,
      isEditMode: Boolean(defaultValues?.id),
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
        isEditMode: Boolean(defaultValues?.id),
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
            {stepId === "type-method" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type de paiement</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Choisir le type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="PAYMENT">Paiement</SelectItem>
                          <SelectItem value="DEPOSIT">Acompte</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="method"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Moyen de paiement (facultatif)</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Choisir le moyen" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="BANK_TRANSFER">
                            Virement bancaire
                          </SelectItem>
                          <SelectItem value="MOBILE_MONEY">
                            Mobile Money
                          </SelectItem>
                          <SelectItem value="CARD">Carte bancaire</SelectItem>
                          <SelectItem value="CHECK">Chèque</SelectItem>
                          <SelectItem value="CASH">Espèces</SelectItem>
                          <SelectItem value="OTHER">Autre</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {stepId === "amount" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="currency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Devise</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Choisir la devise" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="XOF">XOF – Franc CFA</SelectItem>
                          <SelectItem value="EUR">EUR – Euro</SelectItem>
                          <SelectItem value="USD">USD – Dollar américain</SelectItem>
                          <SelectItem value="GBP">
                            GBP – Livre sterling
                          </SelectItem>
                          <SelectItem value="CAD">
                            CAD – Dollar canadien
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Montant</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          inputMode="decimal"
                          placeholder="0.00"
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
                  name="paidAt"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>Date du paiement</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {stepId === "reference-notes" && (
              <div className="grid grid-cols-1 gap-4">
                <FormField
                  control={form.control}
                  name="reference"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Référence (facultatif)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="N° de transaction, de chèque…"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes (facultatif)</FormLabel>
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
              </div>
            )}
          </WizardStepPanel>
        </form>
      </Form>
    );
  },
);
