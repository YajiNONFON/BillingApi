import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // `prisma generate` n'a pas besoin d'une vraie base : une valeur de substitution
    // évite que le build (Docker, CI) échoue quand DATABASE_URL n'est pas encore définie.
    // `migrate deploy` et le serveur, eux, utilisent toujours la vraie variable.
    url:
      process.env.DIRECT_URL ??
      process.env.DATABASE_URL ??
      "postgresql://build:build@localhost:5432/build",
  },
});
