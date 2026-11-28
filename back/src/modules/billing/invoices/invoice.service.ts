import {
  AuditAction,
  AuditEntityType,
  ContractStatus,
  InvoiceStatus,
} from "../../../../generated/prisma/enums";
import { auditService } from "../../../shared/audit/audit.service";
import {
  BadRequestException,
  NotFoundException,
} from "../../../shared/errors/http-errors";
import { clientRepository } from "../../clients/client.repository";
import { contractRepository } from "../../sales/contracts/contract.repository";
import { calculateDueDate } from "./domain/due-date-calculator";
import { calculateInvoice } from "./domain/invoice-calculator";
import { generateInvoiceNumber } from "./domain/invoice-number-generator";
import { invoiceStateMachine } from "./domain/invoice-state-machine";
import { CreateInvoiceDto, UpdateInvoiceDto } from "./invoice.dto";
import { invoiceRepository } from "./invoice.repository";

export const invoiceService = {
  async findOrFail(id: string, userId: string) {
    const invoice = await invoiceRepository.findInvoiceById(id, userId);

    if (!invoice) {
      throw new NotFoundException("Facture introuvable.");
    }

    return invoice;
  },

  /*async createInvoice(userId: string, data: CreateInvoiceDto) {
    const client = await clientRepository.getClientById(data.clientId, userId);

    if (!client) {
      throw new NotFoundException("Client introuvable.");
    }

    const invoiceNumber = await generateInvoiceNumber();

    const calculated = calculateInvoice(
      data.lineItems,
      data.depositPercentage ?? 30,
      data.discountType ?? null,
      data.discountValue ?? null,
      data.taxRate ?? null,
      0,
    );

    const dueDate = calculateDueDate(new Date(), data.dueDate);

    const invoice = await invoiceRepository.createInvoice(
      userId,
      { ...data, dueDate },
      invoiceNumber,
      calculated,
    );

    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.INVOICE,
        entityId: invoice.id,
        action: AuditAction.CREATED,
        newData: invoice as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }

    return invoice;
  },*/

  async createInvoice(userId: string, data: CreateInvoiceDto) {
    const client = await clientRepository.getClientById(data.clientId, userId);

    if (!client) {
      throw new NotFoundException("Client introuvable.");
    }

    // 👇 ajouter ici
    if (data.contractId) {
      const contract = await contractRepository.findContractById(
        data.contractId,
        userId,
      );
      if (!contract) {
        throw new NotFoundException("Contrat introuvable.");
      }
      if (contract.status !== ContractStatus.SIGNED) {
        throw new BadRequestException(
          "Le contrat doit être signé pour créer une facture.",
        );
      }
    }

    const invoiceNumber = await generateInvoiceNumber();

    const calculated = calculateInvoice(
      data.lineItems,
      data.depositPercentage ?? 30,
      data.discountType ?? null,
      data.discountValue ?? null,
      data.taxRate ?? null,
      0,
    );

    const dueDate = calculateDueDate(new Date(), data.dueDate);

    const invoice = await invoiceRepository.createInvoice(
      userId,
      { ...data, dueDate },
      invoiceNumber,
      calculated,
    );

    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.INVOICE,
        entityId: invoice.id,
        action: AuditAction.CREATED,
        newData: invoice as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }

    return invoice;
  },

  async updateInvoice(id: string, userId: string, data: UpdateInvoiceDto) {
    const invoice = await this.findOrFail(id, userId);

    if (invoice.status !== InvoiceStatus.DRAFT) {
      throw new BadRequestException("Seules les factures en brouillon peuvent être modifiées.");
    }

    const calculated = data.lineItems
      ? calculateInvoice(
          data.lineItems,
          data.depositPercentage ?? Number(invoice.depositPercentage) ?? 30,
          data.discountType ?? invoice.discountType ?? null,
          data.discountValue ?? Number(invoice.discountValue) ?? null,
          data.taxRate ?? Number(invoice.taxRate) ?? null,
          Number(invoice.amountPaid) ?? 0,
        )
      : undefined;

    const updatedInvoice = await invoiceRepository.updateInvoice(
      id,
      data,
      calculated,
    );

    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.INVOICE,
        entityId: invoice.id,
        action: AuditAction.UPDATED,
        oldData: invoice as unknown as Record<string, unknown>,
        newData: updatedInvoice as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }

    return updatedInvoice;
  },

  async updateInvoiceStatus(id: string, userId: string, status: InvoiceStatus) {
    const invoice = await this.findOrFail(id, userId);

    invoiceStateMachine.assertTransitionAllowed(invoice.status, status);

    const invoiceStatusChanged = await invoiceRepository.updateInvoiceStatus(
      id,
      status,
    );

    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.INVOICE,
        entityId: invoice.id,
        action: AuditAction.STATUS_CHANGED,
        oldData: invoice as unknown as Record<string, unknown>,
        newData: invoiceStatusChanged as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }

    return invoiceStatusChanged;
  },

  async getAllInvoice(
    userId: string,
    page: number,
    limit: number,
    search?: string,
    status?: InvoiceStatus,
  ) {
    const invoices = await invoiceRepository.getAllInvoice(
      userId,
      page,
      limit,
      search,
      status,
    );
    return invoices;
  },

  async getInvoiceById(id: string, userId: string) {
    return this.findOrFail(id, userId);
  },

  async deleteInvoice(id: string, userId: string) {
    const invoice = await this.findOrFail(id, userId);

    if (
      invoice.status !== InvoiceStatus.DRAFT &&
      invoice.status !== InvoiceStatus.CANCELLED
    ) {
      throw new BadRequestException(
        "Seules les factures en brouillon ou annulées peuvent être supprimées.",
      );
    }

    const deletedInvoice = await invoiceRepository.deleteInvoice(id, userId);

    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.INVOICE,
        entityId: invoice.id,
        action: AuditAction.DELETED,
        oldData: invoice as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }

    return deletedInvoice;
  },
};

/*
 * FLOW OVERVIEW — invoice.service.ts
 *
 * The orchestrator for everything invoice-related.
 * It connects the repository, the domain logic, and the audit trail.
 *
 * - findOrFail: internal helper used by every method that needs an existing invoice.
 *   Throws a clean 404 if not found. Avoids repeating that check everywhere.
 *
 * - createInvoice: validates the client exists, then checks the contract if one is linked
 *   (it must be SIGNED — you can't invoice against an unsigned contract).
 *   Generates a unique invoice number, runs the financial calculation,
 *   computes the due date, then persists everything.
 *   Note: there's a commented-out older version above — the current one adds
 *   the contract validation that was missing before.
 *
 * - updateInvoice: only DRAFT invoices can be edited — anything else is locked.
 *   Recalculates financials only if line items are included in the update payload.
 *   Takes into account what's already been paid (amountPaid) so amountDue stays correct.
 *
 * - updateInvoiceStatus: checks with the state machine that the transition is legal,
 *   then updates the status. The state machine is the single source of truth for what's allowed.
 *
 * - getAllInvoice: thin pass-through to the repository — pagination and filtering
 *   are handled there.
 *
 * - deleteInvoice: only DRAFT or CANCELLED invoices can be deleted.
 *   Anything that's been sent or paid is untouchable.
 *
 * Audit logging is wrapped in try/catch on every mutation —
 * if the audit fails for whatever reason, the main action still goes through.
 * Auditing is informational, it never blocks business operations.
 */
