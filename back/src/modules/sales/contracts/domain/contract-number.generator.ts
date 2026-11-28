import { prisma } from "../../../../infrastructure/database/prisma";

export async function generateContractNumber(
  prefix: string = "CT-",
): Promise<string> {
  let attempts = 0;
  const MAX_ATTEMPTS = 10;

  while (attempts < MAX_ATTEMPTS) {
    const year = new Date().getFullYear();
    const randomDigits = Math.floor(100000 + Math.random() * 900000);
    const contractNumber = `${prefix}${year}-${randomDigits}`;

    const existing = await prisma.contract.findUnique({
      where: { contractNumber },
    });

    if (!existing) return contractNumber;

    attempts++;
  }

  throw new Error(
    "Failed to generate unique contract number after 10 attempts",
  );
}
