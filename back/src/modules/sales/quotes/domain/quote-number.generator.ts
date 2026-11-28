// src/modules/sales/quotes/domain/quote-number.generator.ts

import { prisma } from "../../../../infrastructure/database/prisma";

export async function generateQuoteNumber(
  prefix: string = "QT-",
): Promise<string> {
  let attempts = 0;
  const MAX_ATTEMPTS = 10;

  while (attempts < MAX_ATTEMPTS) {
    const year = new Date().getFullYear();
    const randomDigits = Math.floor(100000 + Math.random() * 900000);
    const quoteNumber = `${prefix}${year}-${randomDigits}`;

    const existing = await prisma.quote.findUnique({ where: { quoteNumber } });

    if (!existing) return quoteNumber;

    attempts++;
  }

  throw new Error("Failed to generate unique quote number after 10 attempts");
}
