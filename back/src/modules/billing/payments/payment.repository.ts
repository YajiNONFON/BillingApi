import {
  DepositStatus,
  InvoiceStatus,
  PaymentMethod,
} from "../../../../generated/prisma/enums";
import { prisma } from "../../../infrastructure/database/prisma";
import { CreatePaymentDto } from "./payment.dto";

export const paymentRepository = {
  async findPaymentById(id: string, invoiceId: string) {
    return prisma.payment.findFirst({
      where: { id, invoiceId },
      include: {
        invoice: { select: { id: true, invoiceNumber: true } },
      },
    });
  },

  async getAllPayment(
    invoiceId: string,
    page: number,
    limit: number,
    search?: string,
    method?: PaymentMethod,
  ) {
    const skip = (page - 1) * limit;

    const where = {
      invoiceId,
      ...(method && { method }),
      ...(search && {
        OR: [
          { notes: { contains: search, mode: "insensitive" as const } },
          { reference: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    };

    const [data, total] = await prisma.$transaction([
      prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          invoice: { select: { id: true, invoiceNumber: true } },
        },
      }),
      prisma.payment.count({ where }),
    ]);

    return { data, total };
  },

  async createPayment(invoiceId: string, data: CreatePaymentDto) {
    return prisma.payment.create({
      data: {
        invoiceId,
        type: data.type,
        amount: data.amount,
        method: data.method,
        reference: data.reference,
        notes: data.notes,
        currency: data.currency,
        paidAt: data.paidAt,
      },
      include: {
        invoice: { select: { id: true, invoiceNumber: true } },
      },
    });
  },

  async deletePayment(id: string) {
    return prisma.payment.delete({
      where: { id },
    });
  },
};

/*
 * FLOW OVERVIEW — payment.repository.ts
 *
 * Handles all database operations for payments. Always scoped to an invoiceId
 * so payments are always linked to a specific invoice.
 *
 * - findPaymentById: fetches a single payment with its invoice reference.
 *   Scoped to invoiceId to prevent cross-invoice lookups.
 *
 * - getAllPayment: paginated list of payments for a given invoice.
 *   Filterable by payment method and searchable by notes or reference.
 *   Count and data run in a single transaction for accurate pagination.
 *
 * - createPayment: saves a new payment record. All financial and metadata fields
 *   come straight from the DTO — no computation happens here.
 *
 * - deletePayment: hard delete — payments are fully removed, not soft-deleted.
 *   Unlike invoices, there's no deletedAt here.
 */
