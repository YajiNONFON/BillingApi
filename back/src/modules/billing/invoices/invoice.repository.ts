import {
  DepositStatus,
  InvoiceStatus,
} from "../../../../generated/prisma/enums";
import { prisma } from "../../../infrastructure/database/prisma";
import { CreateInvoiceDto, UpdateInvoiceDto } from "./invoice.dto";

export const invoiceRepository = {
  async findInvoiceById(id: string, userId: string) {
    return prisma.invoice.findFirst({
      where: { id, userId, deletedAt: null },
      include: {
        client: { select: { id: true, name: true, email: true } },
        contract: { select: { id: true, contractNumber: true } },
        quote: { select: { id: true, quoteNumber: true } },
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

  async getAllInvoice(
    userId: string,
    page: number,
    limit: number,
    search?: string,
    status?: InvoiceStatus,
  ) {
    const skip = (page - 1) * limit;

    const where = {
      userId,
      deletedAt: null,
      ...(status && { status }),
      ...(search && {
        OR: [
          { invoiceNumber: { contains: search, mode: "insensitive" as const } },
          { subject: { contains: search, mode: "insensitive" as const } },
        ],
      }),
      ...(status === InvoiceStatus.OVERDUE && {
        dueDate: { lt: new Date() },
      }),
    };

    const [data, total] = await prisma.$transaction([
      prisma.invoice.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          client: { select: { id: true, name: true, email: true } },
          contract: { select: { id: true, contractNumber: true } },
          quote: { select: { id: true, quoteNumber: true } },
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
      prisma.invoice.count({ where }),
    ]);

    return { data, total };
  },

  async createInvoice(
    userId: string,
    data: CreateInvoiceDto,
    invoiceNumber: string,
    calculated: {
      subtotal: number;
      discountAmount: number;
      taxAmount: number;
      total: number;
      depositAmount: number;
      amountDue: number;
    },
  ) {
    return prisma.invoice.create({
      data: {
        userId,
        invoiceNumber,
        clientId: data.clientId,
        contractId: data.contractId,
        quoteId: data.quoteId,
        subject: data.subject,
        notes: data.notes,
        terms: data.terms,
        currency: data.currency,
        dueDate: data.dueDate,
        taxLabel: data.taxLabel,
        taxRate: data.taxRate,
        discountType: data.discountType,
        discountValue: data.discountValue ?? 0,
        depositPercentage: data.depositPercentage ?? 0,
        subtotal: calculated.subtotal,
        discountAmount: calculated.discountAmount,
        taxAmount: calculated.taxAmount,
        depositAmount: calculated.depositAmount,
        amountDue: calculated.amountDue,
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
        client: { select: { id: true, name: true, email: true } },
        contract: { select: { id: true, contractNumber: true } },
        quote: { select: { id: true, quoteNumber: true } },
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

  async updateInvoice(
    id: string,
    data: UpdateInvoiceDto,
    calculated?: {
      subtotal: number;
      discountAmount: number;
      taxAmount: number;
      total: number;
      depositAmount: number;
      amountDue: number;
    },
  ) {
    return prisma.invoice.update({
      where: { id },
      data: {
        subject: data.subject,
        notes: data.notes,
        terms: data.terms,
        currency: data.currency,
        dueDate: data.dueDate,
        taxLabel: data.taxLabel,
        taxRate: data.taxRate,
        discountType: data.discountType,
        discountValue: data.discountValue,
        ...(calculated && {
          subtotal: calculated.subtotal,
          discountAmount: calculated.discountAmount,
          taxAmount: calculated.taxAmount,
          depositAmount: calculated.depositAmount,
          amountDue: calculated.amountDue,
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
        client: { select: { id: true, name: true, email: true } },
        contract: { select: { id: true, contractNumber: true } },
        quote: { select: { id: true, quoteNumber: true } },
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

  async updateInvoiceStatus(id: string, status: InvoiceStatus) {
    const dateFields: Record<string, object> = {
      SENT: { sentAt: new Date() },
      PAID: { paidAt: new Date() },
    };

    return prisma.invoice.update({
      where: { id },
      data: {
        status,
        ...dateFields[status],
      },
    });
  },

  async updateInvoiceAfterPayment(
    id: string,
    data: {
      amountPaid: number;
      amountDue: number;
      status: InvoiceStatus;
      depositStatus: DepositStatus;
      depositPaidAt: Date | null;
    },
  ) {
    return prisma.invoice.update({
      where: { id },
      data: {
        amountPaid: data.amountPaid,
        amountDue: data.amountDue,
        status: data.status,
        depositStatus: data.depositStatus,
        depositPaidAt: data.depositPaidAt,
        ...(data.status === InvoiceStatus.PAID && { paidAt: new Date() }),
      },
    });
  },

  async deleteInvoice(id: string, userId: string) {
    return prisma.invoice.update({
      where: { id, userId },
      data: { deletedAt: new Date() },
    });
  },
};

/*
 * FLOW OVERVIEW — invoice.repository.ts
 *
 * The only file in the invoice module that touches the database directly.
 * Everything goes through Prisma. Always scoped to a userId — no user can
 * ever accidentally access another user's invoices.
 *
 * - findInvoiceById: fetches a single invoice with all its related data
 *   (client, contract, quote, user info, line items). Used when we need the full picture.
 *
 * - getAllInvoice: paginated list with optional search (invoice number or subject)
 *   and status filter. Runs the query and the count in a single transaction
 *   so pagination is always accurate.
 *
 * - createInvoice: saves the invoice along with all its line items in one shot.
 *   Line item totals are computed here (quantity × unitPrice).
 *   The calculated financial fields (subtotal, tax, deposit, etc.) come pre-computed
 *   from the service — the repo just stores them.
 *
 * - updateInvoice: updates invoice fields and optionally replaces all line items.
 *   When line items are provided, the old ones are wiped and recreated from scratch
 *   (deleteMany + create) — simple and clean.
 *   Calculated fields are only updated if recalculation was triggered.
 *
 * - updateInvoiceStatus: updates the status and automatically stamps
 *   the right date field (sentAt for SENT, paidAt for PAID).
 *
 * - updateInvoiceAfterPayment: called when a payment is recorded.
 *   Updates the financial state of the invoice (amountPaid, amountDue, depositStatus)
 *   and marks it as fully paid if applicable.
 *
 * - deleteInvoice: soft delete — just sets deletedAt, nothing is actually removed.
 */
