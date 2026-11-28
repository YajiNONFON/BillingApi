import {
  AuditAction,
  AuditEntityType,
  ContractStatus,
  QuoteStatus,
} from "../../../../generated/prisma/enums";
import { auditService } from "../../../shared/audit/audit.service";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "../../../shared/errors/http-errors";
import { quoteRepository } from "../quotes/quote.repository";
import { CreateContractDto, UpdateContractDto } from "./contract.dto";
import { contractRepository } from "./contract.repository";
import { generateContractNumber } from "./domain/contract-number.generator";
import { contractStateMachine } from "./domain/contract-state-machine";

export const contractService = {
  async findOrFailQuote(id: string, userId: string) {
    const quote = await quoteRepository.findQuoteById(id, userId);

    if (!quote) {
      throw new NotFoundException("Devis introuvable.");
    }

    if (quote.status !== QuoteStatus.ACCEPTED) {
      throw new BadRequestException(
        "Seuls les devis acceptés peuvent générer un contrat.",
      );
    }

    return quote;
  },

  async findOrFailContract(id: string, userId: string) {
    const contract = await contractRepository.findContractById(id, userId);

    if (!contract) {
      throw new NotFoundException("Contrat introuvable.");
    }

    return contract;
  },

  async createContract(userId: string, data: CreateContractDto) {
    const quote = await this.findOrFailQuote(data.quoteId, userId);

    if (quote.status !== QuoteStatus.ACCEPTED) {
      throw new BadRequestException(
        "Le devis doit être accepté pour créer un contrat.",
      );
    }

    const existingContract = await contractRepository.findByQuoteId(
      data.quoteId,
    );
    if (existingContract) {
      throw new ConflictException("Un contrat existe déjà pour ce devis.");
    }

    const contractNumber = await generateContractNumber();

    const contract = await contractRepository.createContract(
      userId,
      data,
      contractNumber,
      quote.id,
      quote.clientId,
    );

    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.CONTRACT,
        entityId: contract.id,
        action: AuditAction.CREATED,
        newData: contract as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }

    return contract;
  },

  async updateContract(id: string, userId: string, data: UpdateContractDto) {
    const contract = await this.findOrFailContract(id, userId);

    if (contract.status !== ContractStatus.DRAFT) {
      throw new BadRequestException("Seuls les contrats en brouillon peuvent être modifiés.");
    }

    const updatedContract = await contractRepository.updateContract(id, data);

    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.CONTRACT,
        entityId: contract.id,
        action: AuditAction.UPDATED,
        oldData: contract as unknown as Record<string, unknown>,
        newData: updatedContract as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }

    return updatedContract;
  },

  async updateContractStatus(
    id: string,
    userId: string,
    status: ContractStatus,
  ) {
    const contract = await this.findOrFailContract(id, userId);

    contractStateMachine.assertTransitionAllowed(contract.status, status);

    const contractStatusChanged = await contractRepository.updateContractStatus(
      id,
      status,
    );
    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.CONTRACT,
        entityId: contract.id,
        action: AuditAction.STATUS_CHANGED,
        oldData: contract as unknown as Record<string, unknown>,
        newData: contractStatusChanged as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }
    return contractStatusChanged;
  },

  async getAllContracts(
    userId: string,
    page: number,
    limit: number,
    search?: string,
    status?: ContractStatus,
  ) {
    const contracts = await contractRepository.getAllContracts(
      userId,
      page,
      limit,
      search,
      status,
    );
    return contracts;
  },

  async getContractById(id: string, userId: string) {
    return this.findOrFailContract(id, userId);
  },

  async deleteContract(id: string, userId: string) {
    const contract = await this.findOrFailContract(id, userId);

    if (
      contract.status !== ContractStatus.DRAFT &&
      contract.status !== ContractStatus.CANCELLED
    ) {
      throw new BadRequestException(
        "Seuls les contrats en brouillon ou annulés peuvent être supprimés.",
      );
    }
    const deletedContract = await contractRepository.deleteContract(id, userId);
    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.CONTRACT,
        entityId: contract.id,
        action: AuditAction.DELETED,
        oldData: contract as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }

    return deletedContract;
  },
};

/*
 * FLOW OVERVIEW — contract.service.ts
 *
 * Orchestrates contract operations. Contracts sit between quotes and invoices
 * in the business flow: quote gets accepted → contract is created → contract gets
 * signed → invoices can be created against it.
 *
 * - findOrFailQuote: fetches the quote and immediately checks it's ACCEPTED.
 *   A contract can only be born from an accepted quote — anything else throws.
 *
 * - findOrFailContract: standard existence check, throws 404 if not found.
 *
 * - createContract: the most guarded method here. Three checks before anything is saved:
 *   1. The quote must exist and be ACCEPTED
 *   2. No contract already exists for that quote (one quote = one contract)
 *   3. Then generates a contract number and creates it, pulling clientId
 *      directly from the quote so it can't be tampered with via the request.
 *
 * - updateContract: only DRAFT contracts can be edited. Once sent or signed, locked.
 *   Saves a before/after snapshot in the audit log.
 *
 * - updateContractStatus: delegates the transition check to the state machine,
 *   then updates. Logs the status change with before/after snapshots.
 *
 * - deleteContract: only DRAFT or CANCELLED contracts can be deleted.
 *   A signed contract is untouchable — you can't delete what's been legally agreed to.
 *
 * - getAllContracts / getContractById: thin pass-throughs to the repository.
 *
 * Audit logging is wrapped in try/catch everywhere — silent failures,
 * never blocks the main operation.
 */
