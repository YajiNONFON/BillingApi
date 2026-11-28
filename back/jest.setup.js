// Variables minimales pour que la validation d'environnement passe en test.
process.env.NODE_ENV = "test";
process.env.DATABASE_URL ||= "postgresql://test:test@localhost:5432/test";
process.env.JWT_SECRET ||= "secret-de-test-assez-long-1234567890";
