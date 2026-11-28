import {
  AuditAction,
  AuditEntityType,
  InvoiceStatus,
  PaymentMethod,
} from "../../../../generated/prisma/enums";
import { auditService } from "../../../shared/audit/audit.service";
import { NotFoundException } from "../../../shared/errors/http-errors";
import { invoiceRepository } from "../invoices/invoice.repository";
import { receiptService } from "../receipts/receipt.service";
import { reconcileInvoice } from "./domain/payment-reconciliation";
import { validatePayment } from "./domain/payment-validator";
import { CreatePaymentDto } from "./payment.dto";
import { paymentRepository } from "./payment.repository";

export const paymentService = {
  async findInvoiceOrFail(invoiceId: string, userId: string) {
    const invoice = await invoiceRepository.findInvoiceById(invoiceId, userId);

    if (!invoice) {
      throw new NotFoundException("Facture introuvable.");
    }

    return {
      ...invoice,
      total: Number(invoice.total),
      amountPaid: Number(invoice.amountPaid),
      amountDue: Number(invoice.amountDue),
    };
  },

  async findPaymentOrFail(id: string, invoiceId: string) {
    const payment = await paymentRepository.findPaymentById(id, invoiceId);

    if (!payment) {
      throw new NotFoundException("Paiement introuvable.");
    }

    return payment;
  },

  async createPayment(userId: string, data: CreatePaymentDto) {
    const invoice = await this.findInvoiceOrFail(data.invoiceId, userId);

    validatePayment(invoice, data);

    const payment = await paymentRepository.createPayment(data.invoiceId, data);

    const reconciled = reconcileInvoice(invoice, data.amount, data.type);

    await invoiceRepository.updateInvoiceAfterPayment(
      data.invoiceId,
      reconciled,
    );

    if (reconciled.status === InvoiceStatus.PAID) {
      await receiptService.createReceipt(data.invoiceId, userId);
    }

    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.PAYMENT,
        entityId: payment.id,
        action: AuditAction.CREATED,
        newData: payment as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }

    return payment;
  },

  async getAllPayment(
    invoiceId: string,
    page: number,
    limit: number,
    search?: string,
    method?: PaymentMethod,
  ) {
    const payments = await paymentRepository.getAllPayment(
      invoiceId,
      page,
      limit,
      search,
      method,
    );
    return payments;
  },

  async getPaymentById(id: string, invoiceId: string) {
    return this.findPaymentOrFail(id, invoiceId);
  },

  async deletePayment(id: string, invoiceId: string, userId: string) {
    const payment = await this.findPaymentOrFail(id, invoiceId);

    const deletedPayments = await paymentRepository.deletePayment(id);

    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.PAYMENT,
        entityId: payment.id,
        action: AuditAction.DELETED,
        oldData: payment as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }

    return deletedPayments;
  },
};

/*
 * FLOW OVERVIEW — payment.service.ts
 *
 * Orchestrates the full payment lifecycle for an invoice.
 *
 * - findInvoiceOrFail: internal helper that fetches the invoice and throws a 404
 *   if it doesn't exist. Also converts Prisma Decimal fields to plain numbers
 *   so the reconciliation logic doesn't have to deal with Decimal objects.
 *
 * - findPaymentOrFail: same pattern but for payments.
 *
 * - createPayment: the most important method here. The flow is:
 *   1. Fetch the invoice (must exist)
 *   2. Validate the payment against the invoice (handled by payment-validator)
 *   3. Save the payment record
 *   4. Reconcile the invoice — recalculate amountPaid, amountDue, and status
 *   5. Update the invoice with the reconciled state
 *   6. If the invoice is now fully PAID, automatically generate a receipt
 *   The receipt creation is a side effect of full payment — it happens here, not manually.
 *
 * - getAllPayment / getPaymentById: thin pass-throughs to the repository.
 *
 * - deletePayment: finds the payment, hard-deletes it, logs the event.
 *   Note: deleting a payment does NOT reverse the invoice reconciliation —
 *   that would need to be handled separately if required.
 *
 * Audit logging is wrapped in try/catch everywhere — failures are silent
 * and never block the main operation.
 */
