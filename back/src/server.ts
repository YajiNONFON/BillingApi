import { env } from "./shared/config/env"; // valide l'environnement en premier
import { app } from "./app";
import { prisma } from "./infrastructure/database/prisma";
import { logger } from "./infrastructure/logger/logger";
import { startPingCron } from "./infrastructure/cron/ping.cron";
import { startOverdueInvoicesCron } from "./infrastructure/cron/overdue-invoices.cron";

async function startServer() {
  try {
    await prisma.$connect();
    logger.info("PostgreSQL connecté");

    const server = app.listen(env.port, () => {
      logger.info(`Serveur démarré sur le port ${env.port}`);
    });

    startPingCron();
    startOverdueInvoicesCron();

    // Arrêt propre (Render envoie SIGTERM à chaque déploiement).
    const shutdown = async (signal: string) => {
      logger.info(`${signal} reçu, arrêt en cours…`);
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10_000).unref();
    };
    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    logger.error("Impossible de démarrer le serveur", error);
    process.exit(1);
  }
}

startServer();
