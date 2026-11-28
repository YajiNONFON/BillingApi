"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface WizardProgressProps {
  currentStep: number;
  totalSteps: number;
  title: string;
  description?: string;
}

export function WizardProgress({
  currentStep,
  totalSteps,
  title,
  description,
}: WizardProgressProps) {
  return (
    <div className="mb-5 md:mb-6">
      <div className="flex items-center gap-1.5 mb-3">
        {Array.from({ length: totalSteps }).map((_, index) => (
          <span
            key={index}
            className="h-1.5 flex-1 rounded-full transition-colors duration-300"
            style={{ background: index <= currentStep ? "var(--primary)" : "var(--border)" }}
          />
        ))}
      </div>
      <p className="text-xs font-medium" style={{ color: "var(--primary)" }}>
        Étape {currentStep + 1}/{totalSteps}
      </p>
      <h3
        className="text-lg md:text-xl font-bold text-foreground mt-1.5"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {title}
      </h3>
      {description && (
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      )}
    </div>
  );
}

/** Wrapper à monter avec key={step.id} côté appelant pour rejouer la transition à chaque étape */
export function WizardStepPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="animate-in fade-in slide-in-from-right-3 duration-300">
      {children}
    </div>
  );
}

interface WizardFooterNavProps {
  isFirstStep: boolean;
  isLastStep: boolean;
  isLoading?: boolean;
  canSubmit: boolean;
  formId: string;
  submitLabel: string;
  onBack: () => void;
  onNext: () => void;
}

export function WizardFooterNav({
  isFirstStep,
  isLastStep,
  isLoading = false,
  canSubmit,
  formId,
  submitLabel,
  onBack,
  onNext,
}: WizardFooterNavProps) {
  return (
    <div className="flex items-center gap-3 w-full">
      {!isFirstStep && (
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          disabled={isLoading}
          className="h-11 md:h-10 flex-1 md:flex-none md:w-28"
        >
          Retour
        </Button>
      )}

      {isLastStep ? (
        <Button
          type="submit"
          form={formId}
          disabled={isLoading || !canSubmit}
          className="h-11 md:h-10 flex-1 md:ml-auto md:flex-none md:w-auto"
        >
          {isLoading && <Spinner className="mr-2 h-4 w-4" />}
          {submitLabel}
        </Button>
      ) : (
        <Button
          type="button"
          onClick={onNext}
          disabled={isLoading}
          className="h-11 md:h-10 flex-1 md:ml-auto md:flex-none md:w-28"
        >
          Suivant
        </Button>
      )}
    </div>
  );
}
