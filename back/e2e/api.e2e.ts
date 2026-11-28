import request from "supertest";
import { app } from "../src/app";
import { prisma } from "../src/infrastructure/database/prisma";

const PASSWORD = "Passw0rdOK";
const run = Date.now();
const email = (name: string) => `${name}-${run}@test.com`;

const signup = (mail: string) =>
  request(app).post("/api/v1/auth/register").send({
    firstName: "Test",
    lastName: "E2E",
    email: mail,
    password: PASSWORD,
    confirmPassword: PASSWORD,
    country: "BJ",
    companyName: "E2E SARL",
    acceptTerms: true,
  });

describe("API — authentification", () => {
  const alice = email("alice");

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("inscrit un utilisateur et renvoie un jeton", async () => {
    const res = await signup(alice);
    expect(res.status).toBe(201);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.user.role).toBe("USER");
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it("refuse un doublon d'email avec un message clair", async () => {
    const res = await signup(alice);
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/existe déjà/);
  });

  it("MOT DE PASSE ERRONÉ → 401 avec message lisible (bug historique du front)", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: alice, password: "Mauvais123" });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe("Email ou mot de passe incorrect.");
  });

  it("n'indique pas si l'email existe (même message)", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: email("inconnu"), password: PASSWORD });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe("Email ou mot de passe incorrect.");
  });

  it("journalise les connexions réussies et échouées", async () => {
    await request(app).post("/api/v1/auth/login").send({ email: alice, password: PASSWORD });
    const events = await prisma.loginEvent.findMany({ where: { email: alice } });
    expect(events.some((e) => e.success)).toBe(true);
    expect(events.some((e) => !e.success && e.failureReason === "WRONG_PASSWORD")).toBe(true);
    const user = await prisma.user.findUnique({ where: { email: alice } });
    expect(user?.lastLoginAt).not.toBeNull();
    expect(user!.loginCount).toBeGreaterThan(0);
  });

  it("pose un cookie de refresh httpOnly et permet le refresh", async () => {
    const agent = request.agent(app);
    const login = await agent
      .post("/api/v1/auth/login")
      .send({ email: alice, password: PASSWORD });
    const cookie = String(login.headers["set-cookie"]);
    expect(cookie).toMatch(/refreshToken=/);
    expect(cookie).toMatch(/HttpOnly/i);
    const refreshed = await agent.post("/api/v1/auth/refresh");
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.accessToken).toBeDefined();
  });

  it("autorise la déconnexion même sans jeton d'accès valide", async () => {
    const res = await request(app).post("/api/v1/auth/logout");
    expect(res.status).toBe(200);
  });
});

describe("API — isolation entre utilisateurs et rôle admin", () => {
  let tokenA = "";
  let tokenB = "";
  let clientId = "";

  beforeAll(async () => {
    tokenA = (await signup(email("owner"))).body.accessToken;
    tokenB = (await signup(email("intruder"))).body.accessToken;
    const created = await request(app)
      .post("/api/v1/clients")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ name: "Client Secret", email: email("client"), country: "BJ" });
    expect(created.status).toBe(201);
    clientId = created.body.client?.id ?? created.body.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("un utilisateur ne voit pas le client d'un autre", async () => {
    const res = await request(app)
      .get(`/api/v1/clients/${clientId}`)
      .set("Authorization", `Bearer ${tokenB}`);
    expect(res.status).toBe(404);
  });

  it("l'historique d'un client d'autrui reste vide (faille corrigée)", async () => {
    // Contrôle positif : le propriétaire, lui, voit bien l'historique.
    const own = await request(app)
      .get(`/api/v1/audit-logs/${clientId}`)
      .set("Authorization", `Bearer ${tokenA}`);
    expect(own.status).toBe(200);
    expect(own.body.total).toBeGreaterThan(0);

    const res = await request(app)
      .get(`/api/v1/audit-logs/${clientId}`)
      .set("Authorization", `Bearer ${tokenB}`);
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
  });

  it("l'espace admin est interdit à un utilisateur normal", async () => {
    const res = await request(app)
      .get("/api/v1/admin/overview")
      .set("Authorization", `Bearer ${tokenB}`);
    expect(res.status).toBe(403);
  });

  it("un email listé dans ADMIN_EMAILS devient administrateur", async () => {
    const reg = await signup("admin-e2e@test.com");
    const token =
      reg.status === 201
        ? reg.body.accessToken
        : (
            await request(app)
              .post("/api/v1/auth/login")
              .send({ email: "admin-e2e@test.com", password: PASSWORD })
          ).body.accessToken;
    const res = await request(app)
      .get("/api/v1/admin/overview")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.users.total).toBeGreaterThan(0);
  });

  it("l'upload de logo est limité en débit mais ne plante pas sans fichier", async () => {
    const res = await request(app).post("/api/v1/auth/upload-logo");
    expect([400, 429]).toContain(res.status);
  });
});

describe("API — statistiques du tableau de bord", () => {
  it("renvoie un résumé vide mais valide pour un nouveau compte", async () => {
    const token = (await signup(email("stats"))).body.accessToken;
    const res = await request(app).get("/api/v1/stats/summary").set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.currencies).toEqual([]);
    expect(res.body.counts.clients).toBe(0);
    expect(res.body.recentInvoices).toEqual([]);
  });

  it("exige une authentification", async () => {
    const res = await request(app).get("/api/v1/stats/summary");
    expect(res.status).toBe(401);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });
});
