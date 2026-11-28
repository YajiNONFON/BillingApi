import {
  AuditAction,
  AuditEntityType,
} from "../../../../generated/prisma/enums";
import { auditService } from "../../../shared/audit/audit.service";
import {
  ConflictException,
  NotFoundException,
} from "../../../shared/errors/http-errors";
import { invoiceRepository } from "../invoices/invoice.repository";
import { generateReceiptNumber } from "./domain/receipt-number.generator";
import { receiptRepository } from "./receipt.repository";

export const receiptService = {
  async findOrFailReceipt(id: string, userId: string) {
    const receipt = await receiptRepository.findReceiptById(id, userId);

    if (!receipt) {
      throw new NotFoundException("Reçu introuvable.");
    }

    return receipt;
  },

  async findOrFailInvoice(id: string, userId: string) {
    const invoice = await invoiceRepository.findInvoiceById(id, userId);

    if (!invoice) {
      throw new NotFoundException("Facture introuvable.");
    }

    return invoice;
  },

  async createReceipt(invoiceId: string, userId: string) {
    const invoice = await this.findOrFailInvoice(invoiceId, userId);

    const existingReceipt =
      await receiptRepository.findReceiptByInvoiceId(invoiceId);
    if (existingReceipt) {
      throw new ConflictException("Un reçu existe déjà pour cette facture.");
    }

    const receiptNumber = await generateReceiptNumber();

    const receipt = await receiptRepository.createReceipt(
      userId,
      invoice.clientId,
      invoiceId,
      Number(invoice.total),
      invoice.currency,
      receiptNumber,
    );

    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.RECEIPT,
        entityId: receipt.id,
        action: AuditAction.CREATED,
        newData: receipt as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }

    return receipt;
  },

  async getAllReceipts(
    userId: string,
    page: number,
    limit: number,
    search?: string,
  ) {
    const receipt = await receiptRepository.getAllReceipts(
      userId,
      page,
      limit,
      search,
    );
    return receipt;
  },

  async getReceiptById(id: string, userId: string) {
    return this.findOrFailReceipt(id, userId);
  },
};

/*
 * FLOW OVERVIEW — receipt.service.ts
 *
 * Manages receipt creation and retrieval. Receipts are not created manually —
 * they're generated automatically when an invoice reaches PAID status.
 *
 * - findOrFailReceipt: internal helper, throws 404 if the receipt doesn't exist.
 *
 * - findOrFailInvoice: same pattern for invoices — receipts need the invoice
 *   to pull the client, total, and currency.
 *
 * - createReceipt: the core method. Flow:
 *   1. Fetch the invoice (must exist)
 *   2. Check no receipt already exists for this invoice — one invoice = one receipt max
 *   3. Generate a unique receipt number
 *   4. Save the receipt with the invoice's financial data
 *   This is called by paymentService.createPayment when the invoice becomes fully PAID,
 *   not by any controller directly.
 *
 * - getAllReceipts / getReceiptById: standard read operations, scoped to the user.
 *
 * Audit logging follows the same silent try/catch pattern as everywhere else.
 */
