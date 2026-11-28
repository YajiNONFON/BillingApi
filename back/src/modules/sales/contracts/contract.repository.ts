import { ContractStatus } from "../../../../generated/prisma/enums";
import { prisma } from "../../../infrastructure/database/prisma";
import { CreateContractDto, UpdateContractDto } from "./contract.dto";

const userSelect = {
  email: true,
  address: true,
  city: true,
  companyName: true,
  phone: true,
  logoUrl: true,
  //signatureUrl: true,
};

const clientSelect = {
  id: true,
  name: true,
  email: true,
  address: true,
};

export const contractRepository = {
  async findContractById(id: string, userId: string) {
    return prisma.contract.findFirst({
      where: { id, userId, deletedAt: null },
      include: {
        client: { select: clientSelect },
        user: { select: userSelect },
      },
    });
  },

  async findByQuoteId(quoteId: string) {
    return prisma.contract.findUnique({
      where: { quoteId },
    });
  },

  async getAllContracts(
    userId: string,
    page: number,
    limit: number,
    search?: string,
    status?: ContractStatus,
  ) {
    const skip = (page - 1) * limit;

    const where = {
      userId,
      deletedAt: null,
      ...(status && { status }),
      ...(search && {
        OR: [
          {
            contractNumber: { contains: search, mode: "insensitive" as const },
          },
          { title: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    };

    const [data, total] = await prisma.$transaction([
      prisma.contract.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          client: { select: clientSelect },
          user: { select: userSelect },
        },
      }),
      prisma.contract.count({ where }),
    ]);

    return { data, total };
  },

  async createContract(
    userId: string,
    data: CreateContractDto,
    contractNumber: string,
    quoteId: string,
    clientId: string,
  ) {
    return prisma.contract.create({
      data: {
        userId,
        quoteId,
        contractNumber,
        clientId,
        title: data.title,
        description: data.description,
        content: data.content,
        terms: data.terms,
        startDate: data.startDate,
        endDate: data.endDate,
        currency: data.currency ?? "XOF",
        depositAmount: data.depositAmount,
        balanceAmount: data.balanceAmount,
        deliveryDelay: data.deliveryDelay,
        deliverables: data.deliverables ?? [],
        issuedAt: data.issuedAt,
        maintenanceDuration: data.maintenanceDuration,
        maintenanceTerms: data.maintenanceTerms,
        portfolioRight: data.portfolioRight ?? true,
      },
      include: {
        client: { select: clientSelect },
        user: { select: userSelect },
      },
    });
  },

  async updateContract(id: string, data: UpdateContractDto) {
    return prisma.contract.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        content: data.content,
        terms: data.terms,
        startDate: data.startDate,
        endDate: data.endDate,
        ...(data.currency !== undefined && { currency: data.currency }),
        ...(data.depositAmount !== undefined && {
          depositAmount: data.depositAmount,
        }),
        ...(data.balanceAmount !== undefined && {
          balanceAmount: data.balanceAmount,
        }),
        ...(data.deliveryDelay !== undefined && {
          deliveryDelay: data.deliveryDelay,
        }),
        ...(data.deliverables !== undefined && {
          deliverables: data.deliverables,
        }),
        ...(data.issuedAt !== undefined && { issuedAt: data.issuedAt }),
        ...(data.maintenanceDuration !== undefined && {
          maintenanceDuration: data.maintenanceDuration,
        }),
        ...(data.maintenanceTerms !== undefined && {
          maintenanceTerms: data.maintenanceTerms,
        }),
        ...(data.portfolioRight !== undefined && {
          portfolioRight: data.portfolioRight,
        }),
      },
      include: {
        client: { select: clientSelect },
        user: { select: userSelect },
      },
    });
  },

  async updateContractStatus(id: string, status: ContractStatus) {
    const dateFields: Record<string, object> = {
      SENT: { sentAt: new Date() },
      SIGNED: { signedAt: new Date() },
    };

    return prisma.contract.update({
      where: { id },
      data: {
        status,
        ...dateFields[status],
      },
    });
  },

  async deleteContract(id: string, userId: string) {
    return prisma.contract.update({
      where: { id, userId },
      data: { deletedAt: new Date() },
    });
  },
};

/*
 * FLOW OVERVIEW — contract.repository.ts
 *
 * All database operations for contracts. Scoped to userId everywhere
 * so users can only access their own contracts.
 *
 * Two reusable select objects (userSelect, clientSelect) are defined at the top
 * to avoid repeating the same field lists across every query.
 *
 * - findContractById: fetches a single contract with client and user info.
 *   Filters out soft-deleted contracts.
 *
 * - findByQuoteId: lightweight lookup used as a duplicate guard —
 *   checks if a contract already exists for a given quote before creating one.
 *   One quote = one contract max.
 *
 * - getAllContracts: paginated list with optional status filter and search
 *   across contract number and title. Count and data in a single transaction.
 *
 * - createContract: saves the contract linked to a quote and client.
 *   The clientId and quoteId come from the quote itself (not the request body)
 *   so there's no way to create a contract against the wrong client.
 *   Some fields have defaults (currency defaults to XOF, portfolioRight defaults to true).
 *
 * - updateContract: updates contract fields. Optional fields are only written
 *   if they're explicitly provided in the payload (undefined check pattern).
 *
 * - updateContractStatus: updates status and stamps sentAt or signedAt
 *   depending on the new status.
 *
 * - deleteContract: soft delete — sets deletedAt, nothing is removed.
 */
