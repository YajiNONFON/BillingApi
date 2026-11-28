import { prisma } from "../../../../infrastructure/database/prisma";

export async function generateInvoiceNumber(
  prefix: string = "INV-",
): Promise<string> {
  let attempts = 0;
  const MAX_ATTEMPTS = 10;

  while (attempts < MAX_ATTEMPTS) {
    const year = new Date().getFullYear();
    const randomDigits = Math.floor(100000 + Math.random() * 900000);
    const invoiceNumber = `${prefix}${year}-${randomDigits}`;

    const existing = await prisma.invoice.findUnique({
      where: { invoiceNumber },
    });

    if (!existing) return invoiceNumber;

    attempts++;
  }

  throw new Error("Failed to generate unique invoice number after 10 attempts");
}
