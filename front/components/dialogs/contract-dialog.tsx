"use client";

import { getErrorMessage } from "@/lib/api/errors";

import { useRef, useState } from "react";
import {
  useCreateContract,
  useUpdateContract,
} from "@/lib/hooks/use-contracts";
import {
  ContractForm,
  type ContractFormHandle,
  type ContractInput,
} from "@/components/forms/contract-form";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Contract } from "@/lib/types";
import { toast } from "sonner";
import { X } from "lucide-react";
import { WizardFooterNav } from "@/components/forms/form-wizard";
import type { WizardPublicState } from "@/lib/hooks/use-form-wizard";

interface ContractDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contract?: Contract;
  onSuccess?: () => void;
}

const FORM_ID = "contract-form";

export function ContractDialog({
  open,
  onOpenChange,
  contract,
  onSuccess,
}: ContractDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [wizardState, setWizardState] =
    useState<WizardPublicState<ContractInput> | null>(null);
  const formRef = useRef<ContractFormHandle>(null);
  const createContract = useCreateContract();
  const updateContract = useUpdateContract(contract?.id ?? "");

  const handleSubmit = async (data: any) => {
    try {
      setIsLoading(true);
      if (contract) {
        await updateContract.mutateAsync(data);
        toast.success("Contrat mis à jour");
      } else {
        await createContract.mutateAsync(data);
        toast.success("Contrat créé");
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const isEdit = !!contract?.id;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setWizardState(null);
        onOpenChange(next);
      }}
    >
      <DialogContent
        aria-describedby={undefined}
        showCloseButton={false}
        className={`
          p-0 gap-0 flex flex-col overflow-hidden
          w-full max-w-none max-h-[92vh] mx-0 rounded-none rounded-t-3xl
          fixed inset-x-0 left-0 bottom-0 top-auto translate-x-0 translate-y-0
          sm:fixed sm:inset-x-auto sm:left-[50%] sm:top-[50%] sm:bottom-auto
          sm:-translate-x-1/2 sm:-translate-y-1/2
          sm:max-w-3xl sm:max-h-[90vh] sm:mx-auto sm:rounded-2xl
        `}
      >
        {/* ── Header — fixe ── */}
        <div
          className="relative flex items-center justify-between px-4 py-4 md:px-6 shrink-0"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <div className="sm:hidden absolute left-1/2 -translate-x-1/2 top-2">
            <span
              className="block w-9 h-1 rounded-full"
              style={{ background: "var(--border)" }}
            />
          </div>
          <div>
            <DialogTitle className="text-base md:text-lg font-bold text-foreground">
              {contract ? "Modifier le contrat" : "Nouveau contrat"}
            </DialogTitle>
            <p className="text-xs md:text-sm text-muted-foreground mt-0.5">
              {contract
                ? "Mettez à jour le contrat"
                : "Créez un contrat à partir d’un devis accepté"}
            </p>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-muted active:bg-muted shrink-0"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* ── Contenu — scrollable ── */}
        <div className="flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-6">
          <ContractForm
            ref={formRef}
            formId={FORM_ID}
            onSubmit={handleSubmit}
            defaultValues={contract}
            isLoading={isLoading}
            onWizardStateChange={setWizardState}
          />
        </div>

        {/* ── Footer — sticky, toujours visible ── */}
        <div
          className="px-4 py-3.5 md:px-6 md:py-4 shrink-0"
          style={{
            borderTop: "1px solid var(--border)",
            paddingBottom: "calc(0.875rem + env(safe-area-inset-bottom))",
          }}
        >
          {wizardState && (
            <WizardFooterNav
              isFirstStep={wizardState.isFirstStep}
              isLastStep={wizardState.isLastStep}
              isLoading={isLoading}
              canSubmit={wizardState.canSubmit}
              formId={FORM_ID}
              submitLabel={isEdit ? "Enregistrer" : "Créer le contrat"}
              onBack={() => formRef.current?.goBack()}
              onNext={() => formRef.current?.goNext()}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
