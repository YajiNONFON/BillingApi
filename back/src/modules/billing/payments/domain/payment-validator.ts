import {
  DepositStatus,
  InvoiceStatus,
  PaymentType,
} from "../../../../../generated/prisma/enums";
import { BadRequestException } from "../../../../shared/errors/http-errors";
import { InvoiceForPayment } from "../payment.types";

export function validatePayment(
  invoice: InvoiceForPayment,
  payment: { type: PaymentType; amount: number },
): void {
  if (invoice.status === InvoiceStatus.PAID) {
    throw new BadRequestException("Cette facture est déjà payée.");
  }

  if (invoice.status === InvoiceStatus.CANCELLED) {
    throw new BadRequestException("Cette facture est annulée.");
  }

  if (payment.amount <= 0) {
    throw new BadRequestException("Le montant doit être positif.");
  }

  if (
    payment.type === PaymentType.DEPOSIT &&
    invoice.depositStatus === DepositStatus.PAID
  ) {
    throw new BadRequestException("L'acompte a déjà été payé.");
  }

  if (payment.amount > invoice.amountDue) {
    throw new BadRequestException("Le montant dépasse le reste à payer.");
  }
}
