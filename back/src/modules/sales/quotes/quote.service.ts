import {
  AuditAction,
  AuditEntityType,
  QuoteStatus,
} from "../../../../generated/prisma/enums";
import { auditService } from "../../../shared/audit/audit.service";
import {
  BadRequestException,
  NotFoundException,
} from "../../../shared/errors/http-errors";
import { clientRepository } from "../../clients/client.repository";
import { calculateQuote } from "./domain/quote-calculator";
import { generateQuoteNumber } from "./domain/quote-number.generator";
import { quoteStateMachine } from "./domain/quote-state-machine";
import { CreateQuoteDto, UpdateQuoteDto } from "./quote.dto";
import { quoteRepository } from "./quote.repository";

export const quoteService = {
  async findOrFail(id: string, userId: string) {
    const quote = await quoteRepository.findQuoteById(id, userId);

    if (!quote) {
      throw new NotFoundException("Devis introuvable.");
    }

    return quote;
  },

  async createQuote(userId: string, data: CreateQuoteDto) {
    const client = await clientRepository.getClientById(data.clientId, userId);

    if (!client) {
      throw new NotFoundException("Client introuvable.");
    }

    const quoteNumber = await generateQuoteNumber();

    const calculated = calculateQuote(
      data.lineItems,
      data.discountType ?? null,
      data.discountValue ?? null,
      data.taxRate ?? null,
    );
    const quote = await quoteRepository.createQuote(
      userId,
      data,
      quoteNumber,
      calculated,
    );
    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.QUOTE,
        entityId: quote.id,
        action: AuditAction.CREATED,
        newData: quote as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }

    return quote;
  },

  async updateQuote(id: string, userId: string, data: UpdateQuoteDto) {
    const quote = await this.findOrFail(id, userId);

    if (quote.status !== QuoteStatus.DRAFT) {
      throw new BadRequestException("Seuls les devis en brouillon peuvent être modifiés.");
    }

    if (data.clientId) {
      const client = await clientRepository.getClientById(
        data.clientId,
        userId,
      );
      if (!client) throw new NotFoundException("Client introuvable.");
    }

    const calculated = data.lineItems
      ? calculateQuote(
          data.lineItems,
          data.discountType ?? quote.discountType ?? null,
          data.discountValue ?? Number(quote.discountValue) ?? null,
          data.taxRate ?? Number(quote.taxRate) ?? null,
        )
      : undefined;
    const updatedQuote = await quoteRepository.updateQuote(
      id,
      data,
      calculated,
    );
    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.QUOTE,
        entityId: quote.id,
        action: AuditAction.UPDATED,
        oldData: quote as unknown as Record<string, unknown>,
        newData: updatedQuote as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }

    return updatedQuote;
  },

  async updateQuoteStatus(id: string, userId: string, status: QuoteStatus) {
    const quote = await this.findOrFail(id, userId);

    quoteStateMachine.assertTransitionAllowed(quote.status, status);

    const quoteStatusChanged = await quoteRepository.updateQuoteStatus(
      id,
      status,
    );
    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.QUOTE,
        entityId: quote.id,
        action: AuditAction.STATUS_CHANGED,
        oldData: quote as unknown as Record<string, unknown>,
        newData: quoteStatusChanged as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }
    return quoteStatusChanged;
  },

  async getAllQuotes(
    userId: string,
    page: number,
    limit: number,
    search?: string,
    status?: QuoteStatus,
  ) {
    const quotes = await quoteRepository.getAllQuotes(
      userId,
      page,
      limit,
      search,
      status,
    );

    return quotes;
  },

  async getQuoteById(id: string, userId: string) {
    return this.findOrFail(id, userId);
  },

  async deleteQuote(id: string, userId: string) {
    const quote = await this.findOrFail(id, userId);

    if (
      quote.status !== QuoteStatus.DRAFT &&
      quote.status !== QuoteStatus.CANCELLED
    ) {
      throw new BadRequestException(
        "Seuls les devis en brouillon ou annulés peuvent être supprimés.",
      );
    }

    const deletedQuote = await quoteRepository.deleteQuote(id, userId);
    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.QUOTE,
        entityId: quote.id,
        action: AuditAction.DELETED,
        oldData: quote as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }
    return deletedQuote;
  },
};

/*
 * FLOW OVERVIEW — quote.service.ts
 *
 * Orchestrates all quote operations. Same overall structure as invoiceService.
 *
 * - findOrFail: internal helper, throws 404 if the quote doesn't exist.
 *   Called at the start of every method that needs an existing quote.
 *
 * - createQuote: verifies the client exists, generates a unique quote number,
 *   runs the financial calculation, then persists everything.
 *   Simpler than invoices — no contract check, no deposit logic.
 *
 * - updateQuote: only DRAFT quotes can be edited.
 *   If a new clientId is provided, it validates that client exists too.
 *   Recalculates financials only if line items are in the update payload,
 *   using existing values as fallback for discount/tax fields not being changed.
 *
 * - updateQuoteStatus: delegates the transition check to the state machine,
 *   then updates. The state machine is the single source of truth for what's allowed.
 *
 * - deleteQuote: only DRAFT or CANCELLED quotes can be deleted.
 *   Anything that's been sent or further along is untouchable.
 *
 * - getAllQuotes / getQuoteById: thin pass-throughs to the repository.
 *
 * Audit logging follows the same silent try/catch pattern as everywhere else.
 */
