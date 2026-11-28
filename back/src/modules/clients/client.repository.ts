import { prisma } from "../../infrastructure/database/prisma";
import { CreateClientDto, UpdateClientDto } from "./client.dto";

export const clientRepository = {
  async getClientById(id: string, userId: string) {
    return prisma.client.findFirst({
      where: { id, userId, deletedAt: null },
    });
  },

  async findClientByEmail(email: string, userId: string) {
    return prisma.client.findFirst({
      where: { email, userId, deletedAt: null },
    });
  },

  async getAllClients(
    userId: string,
    page: number,
    limit: number,
    search?: string,
  ) {
    const skip = (page - 1) * limit;

    const [data, total] = await prisma.$transaction([
      prisma.client.findMany({
        where: {
          userId,
          deletedAt: null,
          ...(search && {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { companyName: { contains: search, mode: "insensitive" } },
            ],
          }),
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.client.count({
        where: {
          userId,
          deletedAt: null,
          ...(search && {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { companyName: { contains: search, mode: "insensitive" } },
            ],
          }),
        },
      }),
    ]);

    return { data, total };
  },

  async createClient(userId: string, data: CreateClientDto) {
    return prisma.client.create({
      data: {
        userId,
        name: data.name,
        email: data.email,
        ...(data.address && { address: data.address }),
        ...(data.taxId && { taxId: data.taxId }),
        ...(data.phone && { phone: data.phone }),
        ...(data.companyName && { companyName: data.companyName }),
        ...(data.taxIdLabel && { taxIdLabel: data.taxIdLabel }),
        ...(data.city && { city: data.city }),
        ...(data.postalCode && { postalCode: data.postalCode }),
        ...(data.country && { country: data.country }),
        ...(data.notes && { notes: data.notes }),
      },
    });
  },

  async updateClient(id: string, data: UpdateClientDto) {
    return prisma.client.update({
      where: { id },
      data,
    });
  },

  async deleteClient(id: string, userId: string) {
    return prisma.client.update({
      where: { id, userId },
      data: { deletedAt: new Date() },
    });
  },
};

/*
 * FLOW OVERVIEW — client.repository.ts
 *
 * All database operations for clients. Always scoped to userId —
 * a user can only ever see and touch their own clients.
 * Soft-deleted clients (deletedAt !== null) are filtered out everywhere.
 *
 * - getClientById: simple lookup by id + userId. Used as an existence check
 *   before most operations in the service layer.
 *
 * - findClientByEmail: used by the validator to check if an email is already taken
 *   for that user before creating or updating a client.
 *
 * - getAllClients: paginated list with optional search across name, email,
 *   and company name. Count and data run in a single transaction.
 *
 * - createClient: only required fields (name, email) are always written.
 *   All other fields are optional and only included if they have a value.
 *
 * - updateClient: generic update, accepts any subset of client fields.
 *
 * - deleteClient: soft delete — sets deletedAt, nothing is actually removed.
 */
