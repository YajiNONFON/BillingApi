"use client";

import { useCallback, useMemo, useState } from "react";
import type { FieldValues, Path, UseFormReturn } from "react-hook-form";

type WizardFormApi<T extends FieldValues> = Pick<
  UseFormReturn<T>,
  "trigger" | "watch"
>;
export interface WizardStepConfig<T extends FieldValues> {
  id: string;
  title: string;
  description?: string;
  /** Champs de cette étape, utilisés pour form.trigger() avant de passer à la suivante */
  fields: Path<T>[];
}

export interface WizardPublicState<T extends FieldValues> {
  currentStep: number;
  totalSteps: number;
  currentStepConfig: WizardStepConfig<T>;
  isFirstStep: boolean;
  isLastStep: boolean;
  canSubmit: boolean;
  isEditMode: boolean;
}

interface UseFormWizardOptions<T extends FieldValues> {
  form: WizardFormApi<T>;
  steps: WizardStepConfig<T>[];
  /** Valeurs figées au montage, utilisées pour détecter un changement réel en mode édition */
  initialValues?: T;
  isEditMode?: boolean;
}

/**
 * Normalise une valeur pour la comparaison :
 * - undefined/null/"" sont traités comme équivalents (le back renvoie souvent
 *   null/undefined là où le form utilise "")
 * - les chaînes sont trimées
 * - les clés d'objet sont triées pour ignorer l'ordre
 */
function normalizeValue(value: unknown): unknown {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) return value.map(normalizeValue);
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .map(([key, val]) => [key, normalizeValue(val)] as const)
      .sort(([a], [b]) => a.localeCompare(b));
    return Object.fromEntries(entries);
  }
  return value;
}

function isDeepEqual(a: unknown, b: unknown): boolean {
  return (
    JSON.stringify(normalizeValue(a)) === JSON.stringify(normalizeValue(b))
  );
}

export function useFormWizard<T extends FieldValues>({
  form,
  steps,
  initialValues,
  isEditMode = false,
}: UseFormWizardOptions<T>) {
  const [currentStep, setCurrentStep] = useState(0);
  const totalSteps = steps.length;

  const goNext = useCallback(async () => {
    const fieldsToValidate = steps[currentStep]?.fields ?? [];
    const isValid = fieldsToValidate.length
      ? await form.trigger(fieldsToValidate, { shouldFocus: true })
      : true;

    if (isValid) {
      setCurrentStep((step) => Math.min(step + 1, totalSteps - 1));
    }
    return isValid;
  }, [currentStep, form, steps, totalSteps]);

  const goBack = useCallback(() => {
    setCurrentStep((step) => Math.max(step - 1, 0));
  }, []);

  const goToStep = useCallback(
    (index: number) =>
      setCurrentStep(Math.min(Math.max(index, 0), totalSteps - 1)),
    [totalSteps],
  );

  // Souscrit aux changements de valeurs pour le dirty-tracking en mode édition
  const watchedValues = form.watch();

  const hasChanges = useMemo(() => {
    if (!isEditMode || !initialValues) return true;
    return !isDeepEqual(watchedValues, initialValues);
  }, [watchedValues, initialValues, isEditMode]);

  // Mode création : toujours actif. Mode édition : actif seulement si changement réel.
  const canSubmit = !isEditMode || hasChanges;

  return {
    currentStep,
    totalSteps,
    currentStepConfig: steps[currentStep],
    isFirstStep: currentStep === 0,
    isLastStep: currentStep === totalSteps - 1,
    hasChanges,
    canSubmit,
    goNext,
    goBack,
    goToStep,
  };
}

export type UseFormWizardReturn<T extends FieldValues> = ReturnType<
  typeof useFormWizard<T>
>;
