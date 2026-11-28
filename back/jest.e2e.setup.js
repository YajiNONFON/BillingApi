process.env.NODE_ENV = "test";
process.env.JWT_SECRET ||= "secret-e2e-assez-long-1234567890";
process.env.ADMIN_EMAILS = "admin-e2e@test.com";
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL est requis pour les tests e2e (base de TEST uniquement !).");
}
