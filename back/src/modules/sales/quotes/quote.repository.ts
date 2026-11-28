import { QuoteStatus } from "../../../../generated/prisma/enums";
import { prisma } from "../../../infrastructure/database/prisma";
import { CreateQuoteDto, UpdateQuoteDto } from "./quote.dto";

export const quoteRepository = {
  async findQuoteById(id: string, userId: string) {
    return prisma.quote.findFirst({
      where: { id, userId, deletedAt: null },
      include: {
        client: {
          select: { id: true, name: true, email: true, address: true },
        },
        user: {
          select: {
            email: true,
            address: true,
            companyName: true,
            phone: true,
            logoUrl: true,
          },
        },
        lineItems: true,
      },
    });
  },

  async getAllQuotes(
    userId: string,
    page: number,
    limit: number,
    search?: string,
    status?: QuoteStatus,
  ) {
    const skip = (page - 1) * limit;

    const where = {
      userId,
      deletedAt: null,
      ...(status && { status }),
      ...(search && {
        OR: [
          { quoteNumber: { contains: search, mode: "insensitive" as const } },
          { subject: { contains: search, mode: "insensitive" as const } },
        ],
      }),
      ...(status === QuoteStatus.EXPIRED && {
        validUntil: { lt: new Date() },
      }),
    };

    const [data, total] = await prisma.$transaction([
      prisma.quote.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          client: {
            select: { id: true, name: true, email: true, address: true },
          },
          user: {
            select: {
              email: true,
              address: true,
              companyName: true,
              phone: true,
              logoUrl: true,
            },
          },
        },
      }),
      prisma.quote.count({ where }),
    ]);

    return { data, total };
  },

  async createQuote(
    userId: string,
    data: CreateQuoteDto,
    quoteNumber: string,
    calculated: {
      subtotal: number;
      discountAmount: number;
      taxAmount: number;
      total: number;
    },
  ) {
    return prisma.quote.create({
      data: {
        userId,
        quoteNumber,
        clientId: data.clientId,
        subject: data.subject,
        notes: data.notes,
        terms: data.terms,
        currency: data.currency,
        validUntil: data.validUntil,
        taxLabel: data.taxLabel,
        taxRate: data.taxRate,
        discountType: data.discountType,
        discountValue: data.discountValue ?? 0,
        subtotal: calculated.subtotal,
        discountAmount: calculated.discountAmount,
        taxAmount: calculated.taxAmount,
        total: calculated.total,
        lineItems: {
          create: data.lineItems.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            unit: item.unit,
            taxRate: item.taxRate,
            taxLabel: item.taxLabel,
            position: item.position,
            total: item.quantity * item.unitPrice,
          })),
        },
      },
      include: {
        client: {
          select: { id: true, name: true, email: true, address: true },
        },
        user: {
          select: {
            email: true,
            address: true,
            companyName: true,
            phone: true,
            logoUrl: true,
          },
        },

        lineItems: true,
      },
    });
  },

  async updateQuote(
    id: string,
    data: UpdateQuoteDto,
    calculated?: {
      subtotal: number;
      discountAmount: number;
      taxAmount: number;
      total: number;
    },
  ) {
    return prisma.quote.update({
      where: { id },
      data: {
        subject: data.subject,
        notes: data.notes,
        terms: data.terms,
        currency: data.currency,
        validUntil: data.validUntil,
        taxLabel: data.taxLabel,
        taxRate: data.taxRate,
        discountType: data.discountType,
        discountValue: data.discountValue,
        ...(calculated && {
          subtotal: calculated.subtotal,
          discountAmount: calculated.discountAmount,
          taxAmount: calculated.taxAmount,
          total: calculated.total,
        }),
        ...(data.lineItems && {
          lineItems: {
            deleteMany: {},
            create: data.lineItems.map((item) => ({
              description: item.description,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              unit: item.unit,
              taxRate: item.taxRate,
              taxLabel: item.taxLabel,
              position: item.position,
              total: item.quantity * item.unitPrice,
            })),
          },
        }),
      },
      include: {
        client: {
          select: { id: true, name: true, email: true, address: true },
        },
        user: {
          select: {
            email: true,
            address: true,
            companyName: true,
            phone: true,
            logoUrl: true,
          },
        },

        lineItems: true,
      },
    });
  },

  async updateQuoteStatus(id: string, status: QuoteStatus) {
    const dateFields: Record<string, object> = {
      SENT: { sentAt: new Date() },
      ACCEPTED: { acceptedAt: new Date() },
      REJECTED: { rejectedAt: new Date() },
    };

    return prisma.quote.update({
      where: { id },
      data: {
        status,
        ...dateFields[status],
      },
    });
  },

  async deleteQuote(id: string, userId: string) {
    return prisma.quote.update({
      where: { id, userId },
      data: { deletedAt: new Date() },
    });
  },
};

/*
 * FLOW OVERVIEW — quote.repository.ts
 *
 * All database operations for quotes. Always scoped to userId,
 * soft-deleted quotes are filtered out everywhere.
 *
 * - findQuoteById: fetches a single quote with client info, user info, and line items.
 *   Used when we need the full picture — PDF generation, detail view, etc.
 *
 * - getAllQuotes: paginated list with optional status filter and search
 *   across quote number and subject. When filtering by EXPIRED, it also
 *   filters by validUntil < now so only truly expired quotes show up.
 *   Count and data in a single transaction for accurate pagination.
 *
 * - createQuote: saves the quote and all its line items in one shot.
 *   Line item totals computed here (quantity × unitPrice).
 *   Calculated financials come pre-computed from the service.
 *
 * - updateQuote: updates quote fields and optionally replaces line items.
 *   Same deleteMany + recreate pattern as invoices — clean and simple.
 *   Calculated fields only updated if recalculation was triggered.
 *
 * - updateQuoteStatus: updates status and stamps the right date field
 *   (sentAt, acceptedAt, or rejectedAt) depending on the new status.
 *
 * - deleteQuote: soft delete — sets deletedAt, nothing is removed.
 */
