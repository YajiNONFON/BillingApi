import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "../docs/swagger";
import { env } from "./shared/config/env";
import { errorMiddleware } from "./shared/middlewares/error.middleware";
import router from "./routes";
import { prisma } from "./infrastructure/database/prisma";

export const app = express();

// Derrière le proxy de Render : nécessaire pour lire la vraie IP du client
// (limiteur de débit, journal des connexions).
app.set("trust proxy", 1);

// ─── Sécurité ────────────────────────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      // Pas d'origine = appel serveur à serveur ou outil (curl, ping) : autorisé.
      if (!origin || env.frontendOrigins.includes(origin.replace(/\/$/, ""))) {
        return callback(null, true);
      }
      callback(null, false);
    },
    credentials: true,
  }),
);

// ─── Body parsing ────────────────────────────────────────────────────────────
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ─── Documentation (jamais exposée en production) ───────────────────────────
if (!env.isProduction) {
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use("/api/v1", router);

// ─── Health check ────────────────────────────────────────────────────────────
// Interroge aussi la base : un seul ping toutes les 14 min garde Render
// réveillé ET empêche Supabase de se mettre en pause pour inactivité.
app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: "ok",
      database: "up",
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(503).json({
      status: "degraded",
      database: "down",
      timestamp: new Date().toISOString(),
    });
  }
});

// ─── Gestion d'erreurs (toujours en dernier) ─────────────────────────────────
app.use(errorMiddleware);
