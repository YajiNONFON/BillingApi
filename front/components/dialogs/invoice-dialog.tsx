"use client";

import { getErrorMessage } from "@/lib/api/errors";

import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useCreateInvoice, useUpdateInvoice } from "@/lib/hooks/use-invoices";
import { useClients } from "@/lib/hooks/use-clients";
import {
  InvoiceForm,
  type InvoiceFormHandle,
} from "@/components/forms/invoice-form";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Invoice } from "@/lib/types";
import { toast } from "sonner";
import { invoicesService } from "@/lib/api/services/invoices.service";
import { Loader2, X } from "lucide-react";
import { WizardFooterNav } from "@/components/forms/form-wizard";
import type { WizardPublicState } from "@/lib/hooks/use-form-wizard";
import type { InvoiceInput } from "@/lib/validations";

interface InvoiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice?: Invoice;
  onSuccess?: () => void;
}

const FORM_ID = "invoice-form";

export function InvoiceDialog({
  open,
  onOpenChange,
  invoice,
  onSuccess,
}: InvoiceDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [wizardState, setWizardState] =
    useState<WizardPublicState<InvoiceInput> | null>(null);
  const formRef = useRef<InvoiceFormHandle>(null);
  const createInvoice = useCreateInvoice();
  const updateInvoice = useUpdateInvoice(invoice?.id ?? "");
  const { clients, isLoading: isLoadingClients } = useClients();

  const { data: fullInvoice, isLoading: isLoadingInvoice } = useQuery({
    queryKey: ["invoice", invoice?.id],
    queryFn: () => invoicesService.getInvoiceById(invoice!.id),
    enabled: !!invoice?.id && open,
  });

  const handleSubmit = async (data: any) => {
    try {
      setIsLoading(true);
      const cleanData = {
        ...data,
        contractId: data.contractId || undefined,
        quoteId: data.quoteId || undefined,
        notes: data.notes || undefined,
        terms: data.terms || undefined,
        taxLabel: data.taxLabel || undefined,
        taxRate: data.taxRate || undefined,
        dueDate: data.dueDate || undefined,
      };

      if (invoice) {
        await updateInvoice.mutateAsync(cleanData);
        toast.success("Facture mise à jour");
      } else {
        await createInvoice.mutateAsync(cleanData);
        toast.success("Facture créée");
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const isBusy = (invoice && isLoadingInvoice) || isLoadingClients;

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
              {invoice ? "Modifier la facture" : "Nouvelle facture"}
            </DialogTitle>
            <p className="text-xs md:text-sm text-muted-foreground mt-0.5">
              {invoice
                ? "Mettez à jour la facture"
                : "Créez une facture pour un client"}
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
          {isBusy ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <InvoiceForm
              key={fullInvoice?.id ?? invoice?.id ?? "new"}
              ref={formRef}
              formId={FORM_ID}
              onSubmit={handleSubmit}
              clients={clients}
              defaultValues={fullInvoice ?? invoice}
              isLoading={isLoading}
              onWizardStateChange={setWizardState}
            />
          )}
        </div>

        {/* ── Footer — sticky, caché pendant le chargement ── */}
        {!isBusy && wizardState && (
          <div
            className="px-4 py-3.5 md:px-6 md:py-4 shrink-0"
            style={{
              borderTop: "1px solid var(--border)",
              paddingBottom: "calc(0.875rem + env(safe-area-inset-bottom))",
            }}
          >
            <WizardFooterNav
              isFirstStep={wizardState.isFirstStep}
              isLastStep={wizardState.isLastStep}
              isLoading={isLoading}
              canSubmit={wizardState.canSubmit}
              formId={FORM_ID}
              submitLabel={invoice ? "Enregistrer" : "Créer la facture"}
              onBack={() => formRef.current?.goBack()}
              onNext={() => formRef.current?.goNext()}
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
