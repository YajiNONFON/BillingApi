import { prisma } from "../../../../infrastructure/database/prisma";

export async function generateReceiptNumber(
  prefix: string = "REC-",
): Promise<string> {
  let attempts = 0;
  const MAX_ATTEMPTS = 10;

  while (attempts < MAX_ATTEMPTS) {
    const year = new Date().getFullYear();
    const randomDigits = Math.floor(100000 + Math.random() * 900000);
    const receiptNumber = `${prefix}${year}-${randomDigits}`;

    const existing = await prisma.receipt.findUnique({
      where: { receiptNumber },
    });

    if (!existing) return receiptNumber;

    attempts++;
  }

  throw new Error("Failed to generate unique receipt number after 10 attempts");
}
