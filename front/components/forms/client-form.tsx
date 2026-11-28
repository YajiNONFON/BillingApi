"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { clientSchema, type ClientInput } from "@/lib/validations";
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
import { Client } from "@/lib/types";
import {
  useFormWizard,
  type WizardStepConfig,
  type WizardPublicState,
} from "@/lib/hooks/use-form-wizard";
import {
  WizardProgress,
  WizardStepPanel,
} from "@/components/forms/form-wizard";

interface ClientFormProps {
  onSubmit: (data: ClientInput) => Promise<void>;
  defaultValues?: Partial<Client>;
  isLoading?: boolean;
  formId?: string;
  onWizardStateChange?: (state: WizardPublicState<ClientInput>) => void;
}

export interface ClientFormHandle {
  goNext: () => Promise<boolean>;
  goBack: () => void;
}

const CLIENT_STEPS: WizardStepConfig<ClientInput>[] = [
  {
    id: "identity",
    title: "Identité",
    description: "Nom et email du client",
    fields: ["name", "email"],
  },
  {
    id: "contact",
    title: "Coordonnées",
    description: "Téléphone et entreprise",
    fields: ["phone", "companyName"],
  },
  {
    id: "tax-address",
    title: "Taxe et adresse",
    description: "Identifiant fiscal et adresse",
    fields: ["taxId", "taxIdLabel", "address"],
  },
  {
    id: "location-notes",
    title: "Lieu et notes",
    description: "Ville, pays et notes complémentaires",
    fields: ["city", "postalCode", "country", "notes"],
  },
];

export const ClientForm = forwardRef<ClientFormHandle, ClientFormProps>(
  function ClientForm(
    { onSubmit, defaultValues, isLoading = false, formId, onWizardStateChange },
    ref,
  ) {
    const initialValues = useMemo<ClientInput>(
      () => ({
        name: defaultValues?.name ?? "",
        email: defaultValues?.email ?? "",
        phone: defaultValues?.phone ?? "",
        companyName: defaultValues?.companyName ?? "",
        taxId: defaultValues?.taxId ?? "",
        taxIdLabel: defaultValues?.taxIdLabel ?? "",
        address: defaultValues?.address ?? "",
        city: defaultValues?.city ?? "",
        postalCode: defaultValues?.postalCode ?? "",
        country: defaultValues?.country ?? "",
        notes: defaultValues?.notes ?? "",
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [JSON.stringify(defaultValues ?? {})],
    );

    const form = useForm<ClientInput>({
      resolver: zodResolver(clientSchema) as any,
      defaultValues: initialValues,
    });

    const wizard = useFormWizard<ClientInput>({
      form,
      steps: CLIENT_STEPS,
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

    const { currentStep, currentStepConfig } = wizard;

    return (
      <Form {...form}>
        <form id={formId} onSubmit={form.handleSubmit(onSubmit)}>
          <WizardProgress
            currentStep={wizard.currentStep}
            totalSteps={wizard.totalSteps}
            title={currentStepConfig.title}
            description={currentStepConfig.description}
          />

          <WizardStepPanel key={currentStepConfig.id}>
            {currentStep === 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nom du client</FormLabel>
                      <FormControl>
                        <Input placeholder="Jean Dupont" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="contact@acme.com"
                          type="email"
                          inputMode="email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {currentStep === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Téléphone</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="+225 01 02 03 04 05"
                          type="tel"
                          inputMode="tel"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="companyName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Entreprise</FormLabel>
                      <FormControl>
                        <Input placeholder="Société Exemple" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="taxId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Numéro fiscal</FormLabel>
                        <FormControl>
                          <Input placeholder="CI-123456789" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="taxIdLabel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Intitulé fiscal</FormLabel>
                        <FormControl>
                          <Input placeholder="Numéro de TVA" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Adresse</FormLabel>
                      <FormControl>
                        <Input placeholder="12 rue des Cocotiers" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ville</FormLabel>
                        <FormControl>
                          <Input placeholder="Abidjan" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="postalCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Code postal</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="00225"
                            inputMode="numeric"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pays</FormLabel>
                        <FormControl>
                          <Input placeholder="Côte d’Ivoire" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Notes complémentaires sur ce client…"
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
