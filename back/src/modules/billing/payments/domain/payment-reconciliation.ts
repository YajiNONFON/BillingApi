import {
  DepositStatus,
  InvoiceStatus,
  PaymentType,
} from "../../../../../generated/prisma/enums";
import { InvoiceForPayment } from "../payment.types";

export function reconcileInvoice(
  invoice: InvoiceForPayment,
  paymentAmount: number,
  paymentType: PaymentType,
): {
  amountPaid: number;
  amountDue: number;
  status: InvoiceStatus;
  depositStatus: DepositStatus;
  depositPaidAt: Date | null;
} {
  const amountPaid = invoice.amountPaid + paymentAmount;

  const amountDue = Math.max(0, invoice.total - amountPaid);

  let status: InvoiceStatus;
  if (amountPaid >= invoice.total) {
    status = InvoiceStatus.PAID;
  } else if (amountPaid > 0) {
    status = InvoiceStatus.PARTIALLY_PAID;
  } else {
    status = InvoiceStatus.SENT;
  }

  const depositStatus =
    paymentType === PaymentType.DEPOSIT
      ? DepositStatus.PAID
      : invoice.depositStatus;

  const depositPaidAt = paymentType === PaymentType.DEPOSIT ? new Date() : null;

  return {
    amountPaid,
    amountDue,
    status,
    depositStatus,
    depositPaidAt,
  };
}

/*
 * FLOW OVERVIEW — payment-reconciliation.ts
 *
 * Pure function — no database, no side effects. Just figures out the new financial
 * state of an invoice after a payment comes in.
 *
 * What it does:
 * 1. Adds the new payment to what's already been paid (amountPaid)
 * 2. Recalculates what's still owed (amountDue = total - amountPaid, minimum 0)
 * 3. Determines the new invoice status:
 *    - amountPaid >= total → PAID
 *    - amountPaid > 0 but not full → PARTIALLY_PAID
 *    - nothing paid → stays SENT
 * 4. If the payment type is DEPOSIT, marks the deposit as PAID and stamps depositPaidAt.
 *    Otherwise, the existing depositStatus is left untouched.
 *
 * The result gets passed directly to updateInvoiceAfterPayment in the repository.
 */
