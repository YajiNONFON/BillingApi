import "dotenv/config";
import { z } from "zod";

/**
 * Validation centralisée des variables d'environnement.
 * Le serveur refuse de démarrer avec un message clair si quelque chose manque.
 */
const csv = (value?: string) =>
  (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL est requis"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET doit faire au moins 16 caractères"),

  // Un ou plusieurs domaines du front, séparés par des virgules.
  FRONTEND_URL: z.string().default("http://localhost:3000"),

  // Cookie de refresh : "none" est nécessaire si front et back sont sur
  // deux domaines différents (ex. Vercel + Render). "lax" si même site.
  COOKIE_SAMESITE: z.enum(["lax", "strict", "none"]).optional(),

  // Emails qui reçoivent automatiquement le rôle ADMIN.
  ADMIN_EMAILS: z.string().optional(),

  // Cloudinary (optionnel : sans lui, l'upload de logo est désactivé).
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),

  // Anti-veille Render : URL publique du back (Render fournit
  // RENDER_EXTERNAL_URL automatiquement) et fréquence.
  SELF_URL: z.string().optional(),
  RENDER_EXTERNAL_URL: z.string().optional(),
  KEEP_ALIVE_ENABLED: z.enum(["true", "false"]).optional(),
  KEEP_ALIVE_CRON: z.string().default("*/14 * * * *"),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  throw new Error(`❌ Variables d'environnement invalides :\n${details}`);
}

const raw = parsed.data;
const isProduction = raw.NODE_ENV === "production";
const frontendOrigins = csv(raw.FRONTEND_URL).map((o) => o.replace(/\/$/, ""));
const selfUrl = (raw.SELF_URL || raw.RENDER_EXTERNAL_URL || "").replace(/\/$/, "");

export const env = {
  nodeEnv: raw.NODE_ENV,
  isProduction,
  isTest: raw.NODE_ENV === "test",
  port: raw.PORT,
  databaseUrl: raw.DATABASE_URL,
  jwtSecret: raw.JWT_SECRET,
  frontendOrigins,
  cookieSameSite: raw.COOKIE_SAMESITE ?? (isProduction ? "none" : "lax"),
  adminEmails: csv(raw.ADMIN_EMAILS).map((e) => e.toLowerCase()),
  cloudinary: {
    cloudName: raw.CLOUDINARY_CLOUD_NAME,
    apiKey: raw.CLOUDINARY_API_KEY,
    apiSecret: raw.CLOUDINARY_API_SECRET,
    enabled: Boolean(
      raw.CLOUDINARY_CLOUD_NAME &&
        raw.CLOUDINARY_API_KEY &&
        raw.CLOUDINARY_API_SECRET,
    ),
  },
  keepAlive: {
    enabled: raw.KEEP_ALIVE_ENABLED
      ? raw.KEEP_ALIVE_ENABLED === "true"
      : isProduction,
    cron: raw.KEEP_ALIVE_CRON,
    url: selfUrl,
  },
} as const;
