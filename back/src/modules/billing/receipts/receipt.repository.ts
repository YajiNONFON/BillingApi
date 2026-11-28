import { prisma } from "../../../infrastructure/database/prisma";

const invoiceInclude = {
  select: {
    id: true,
    invoiceNumber: true,
    lineItems: {
      select: {
        id: true,
        description: true,
        quantity: true,
        unit: true,
        unitPrice: true,
        total: true,
      },
      orderBy: { position: "asc" as const },
    },
  },
};

const fullInclude = {
  user: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      companyName: true,
      email: true,
      address: true,
      phone: true,
      logoUrl: true,
      city: true,
    },
  },
  client: { select: { id: true, name: true, email: true } },
  invoice: invoiceInclude,
};

export const receiptRepository = {
  async findReceiptById(id: string, userId: string) {
    return prisma.receipt.findFirst({
      where: { id, userId },
      include: fullInclude,
    });
  },

  async findReceiptByInvoiceId(invoiceId: string) {
    return prisma.receipt.findUnique({
      where: { invoiceId },
    });
  },

  async getAllReceipts(
    userId: string,
    page: number,
    limit: number,
    search?: string,
  ) {
    const skip = (page - 1) * limit;

    const where = {
      userId,
      ...(search && {
        OR: [
          {
            receiptNumber: { contains: search, mode: "insensitive" as const },
          },
          {
            client: {
              name: { contains: search, mode: "insensitive" as const },
            },
          },
        ],
      }),
    };

    const [data, total] = await prisma.$transaction([
      prisma.receipt.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: fullInclude,
      }),
      prisma.receipt.count({ where }),
    ]);

    return { data, total };
  },

  async createReceipt(
    userId: string,
    clientId: string,
    invoiceId: string,
    total: number,
    currency: string,
    receiptNumber: string,
  ) {
    return prisma.receipt.create({
      data: {
        userId,
        invoiceId,
        clientId,
        total,
        currency,
        receiptNumber,
      },
      include: fullInclude,
    });
  },
};
