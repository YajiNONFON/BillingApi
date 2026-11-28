import cron from "node-cron";
import { prisma } from "../database/prisma";
import { InvoiceStatus } from "../../../generated/prisma/enums";
import { logger } from "../logger/logger";

/** Marque EN RETARD les factures envoyées dont l'échéance est dépassée. */
export const markOverdueInvoices = async (): Promise<number> => {
  const result = await prisma.invoice.updateMany({
    where: {
      status: { in: [InvoiceStatus.SENT, InvoiceStatus.PARTIALLY_PAID] },
      dueDate: { lt: new Date() },
      deletedAt: null,
    },
    data: { status: InvoiceStatus.OVERDUE },
  });
  return result.count;
};

/**
 * Tous les jours à minuit (Africa/Porto-Novo = UTC+1, comme le Bénin).
 * Démarré explicitement par server.ts (plus d'effet de bord à l'import).
 */
export const startOverdueInvoicesCron = (): void => {
  cron.schedule(
    "0 0 * * *",
    async () => {
      try {
        const count = await markOverdueInvoices();
        logger.info(`${count} facture(s) passée(s) en retard`);
      } catch (error) {
        logger.error("Cron des factures en retard en échec", error);
      }
    },
    { timezone: "Africa/Porto-Novo" },
  );
};
