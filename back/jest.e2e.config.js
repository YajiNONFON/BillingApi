/** Tests de bout en bout : vraie base PostgreSQL (DATABASE_URL), vrai Express. */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["<rootDir>/e2e/**/*.e2e.ts"],
  setupFiles: ["<rootDir>/jest.e2e.setup.js"],
  testTimeout: 30000,
};
