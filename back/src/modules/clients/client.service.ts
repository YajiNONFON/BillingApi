import { AuditAction, AuditEntityType } from "../../../generated/prisma/enums";
import { auditService } from "../../shared/audit/audit.service";
import { NotFoundException } from "../../shared/errors/http-errors";
import { CreateClientDto, UpdateClientDto } from "./client.dto";
import { clientRepository } from "./client.repository";
import { clientValidator } from "./domain/client-validator";

export const clientService = {
  async createClient(userId: string, data: CreateClientDto) {
    await clientValidator.assertEmailNotTaken(data.email, userId);
    const client = await clientRepository.createClient(userId, data);

    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.CLIENT,
        entityId: client.id,
        action: AuditAction.CREATED,
        newData: client as unknown as Record<string, unknown>,
      });
    } catch {
      //Silent auditing never blocks action.
    }
    return client;
  },

  async getAllClients(
    userId: string,
    page: number,
    limit: number,
    search?: string,
  ) {
    const clients = await clientRepository.getAllClients(
      userId,
      page,
      limit,
      search,
    );
    return clients;
  },

  async getClientById(id: string, userId: string) {
    const client = await clientRepository.getClientById(id, userId);

    if (!client) {
      throw new NotFoundException("Client introuvable.");
    }

    return client;
  },

  async updateClient(id: string, userId: string, data: UpdateClientDto) {
    const client = await clientRepository.getClientById(id, userId);

    if (!client) {
      throw new NotFoundException("Client introuvable.");
    }
    if (data.email) {
      await clientValidator.assertEmailNotTaken(data.email, userId, id);
    }

    const updatedClient = await clientRepository.updateClient(id, data);

    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.CLIENT,
        entityId: client.id,
        action: AuditAction.UPDATED,
        oldData: client as unknown as Record<string, unknown>,
        newData: updatedClient as unknown as Record<string, unknown>,
      });
    } catch {
      // Silent auditing never blocks action.
    }
    return updatedClient;
  },

  async deleteClient(id: string, userId: string) {
    const client = await clientRepository.getClientById(id, userId);

    if (!client) {
      throw new NotFoundException("Client introuvable.");
    }

    const deletedClient = await clientRepository.deleteClient(id, userId);

    try {
      await auditService.logAction({
        userId,
        entityType: AuditEntityType.CLIENT,
        entityId: client.id,
        action: AuditAction.DELETED,
        oldData: client as unknown as Record<string, unknown>,
      });
    } catch {
      // Silent auditing never blocks action.
    }

    return deletedClient;
  },
};

/*
 * FLOW OVERVIEW — client.service.ts
 *
 * Business logic for managing clients. Pretty straightforward compared to
 * invoices or payments — no state machine, no financial calculations.
 *
 * - createClient: checks the email isn't already taken for this user,
 *   then creates the client and logs the event.
 *
 * - getAllClients / getClientById: standard reads. getClientById throws a 404
 *   if the client doesn't exist or doesn't belong to the user.
 *
 * - updateClient: verifies the client exists first, then checks if the new email
 *   (if provided) is already taken by another client — passing the current id
 *   so we don't flag the client's own existing email as a conflict.
 *   Saves a before/after snapshot in the audit log.
 *
 * - deleteClient: verifies existence, then soft-deletes and logs it.
 *
 * Audit logging is wrapped in try/catch everywhere — silent failures,
 * never blocks the main operation.
 */
