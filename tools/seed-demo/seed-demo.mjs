#!/usr/bin/env node
/**
 * Demo data for Eya Facture, created THROUGH THE API (exactly as the app would).
 * No dependencies: Node 18+ is enough.
 *
 *   EYA_EMAIL=you@example.com EYA_PASSWORD='***' node seed-demo.mjs
 *   (optional) EYA_API=https://your-api/api/v1   — defaults to http://localhost:5000/api/v1
 *
 * Content: 6 clients, 8 quotes, 18 invoices (paid, partial, sent, overdue, draft)
 * and their payments, spread over ~5 months.
 * Then run backdate-demo.sql to spread the DATES (the API sets dates to "today").
 * Note: the demo records themselves are in French, like the app UI.
 */
const API = (process.env.EYA_API ?? "http://localhost:5000/api/v1").replace(/\/$/, "");
const EMAIL = process.env.EYA_EMAIL;
const PASSWORD = process.env.EYA_PASSWORD;
if (!EMAIL || !PASSWORD) {
  console.error("Set EYA_EMAIL and EYA_PASSWORD (see the file header).");
  process.exit(1);
}

let token = "";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

async function call(method, path, body, { soft = false } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : {};
  if (!res.ok) {
    const msg = `${method} ${path} → ${res.status} ${json.message ?? text}`;
    if (soft) { console.warn("  ⚠", msg); return null; }
    throw new Error(msg);
  }
  await sleep(60);
  return json;
}

// ── Data ────────────────────────────────────────────────────────────────────
const CLIENTS = [
  ["Hôtel Bénin Palace", "Cotonou", "demo.hotel@eyafacture.test"],
  ["Kaktus Immo", "Cotonou", "demo.kaktus@eyafacture.test"],
  ["Boutique Stinova", "Porto-Novo", "demo.stinova@eyafacture.test"],
  ["Garage Adjovi", "Abomey-Calavi", "demo.garage@eyafacture.test"],
  ["Studio Kpédé", "Cotonou", "demo.studio@eyafacture.test"],
  ["Pharmacie Dossou", "Parakou", "demo.pharmacie@eyafacture.test"],
];

// [client, subject, amount (XOF), issued N days ago, scenario, payments [{pct, N days ago, method}]]
const M = { mm: "MOBILE_MONEY", bank: "BANK_TRANSFER", cash: "CASH" };
const INVOICES = [
  [0, "Application de réservation", 450000, 128, "PAID", [{ pct: 100, d: 120, m: M.bank }]],
  [1, "Refonte du site web", 300000, 112, "PAID", [{ pct: 50, d: 108, m: M.mm }, { pct: 50, d: 95, m: M.mm }]],
  [2, "Boutique en ligne", 220000, 98, "PAID", [{ pct: 100, d: 92, m: M.mm }]],
  [3, "Logo et charte graphique", 90000, 84, "PAID", [{ pct: 100, d: 80, m: M.cash }]],
  [4, "Maintenance mensuelle", 60000, 70, "PAID", [{ pct: 100, d: 66, m: M.mm }]],
  [5, "Gestion de stock", 380000, 62, "PAID", [{ pct: 60, d: 58, m: M.bank }, { pct: 40, d: 40, m: M.bank }]],
  [5, "Support technique", 65000, 55, "OVERDUE", []],
  [0, "Maintenance trimestrielle", 80000, 50, "PAID", [{ pct: 100, d: 46, m: M.mm }]],
  [1, "Module de paiement", 260000, 44, "PARTIAL", [{ pct: 50, d: 40, m: M.mm }]],
  [2, "Campagne réseaux sociaux", 120000, 38, "OVERDUE", []],
  [3, "Application mobile", 540000, 30, "PAID", [{ pct: 100, d: 24, m: M.bank }]],
  [4, "Site vitrine", 150000, 22, "SENT", []],
  [5, "Maintenance mensuelle", 80000, 15, "PAID", [{ pct: 100, d: 11, m: M.mm }]],
  [0, "Tableau de bord interne", 310000, 9, "PARTIAL", [{ pct: 40, d: 5, m: M.bank }]],
  [1, "Hébergement annuel", 95000, 6, "PAID", [{ pct: 100, d: 3, m: M.mm }]],
  [3, "Intégration WhatsApp", 140000, 4, "PAID", [{ pct: 100, d: 1, m: M.mm }]],
  [2, "Formation de l'équipe", 175000, 3, "SENT", []],
  [4, "Audit SEO", 70000, 1, "DRAFT", []],
];

// [client, subject, amount, created N days ago, final status]
const QUOTES = [
  [0, "Application de réservation", 450000, 135, "ACCEPTED"],
  [3, "Application mobile", 540000, 75, "ACCEPTED"],
  [5, "Gestion de stock", 380000, 68, "ACCEPTED"],
  [2, "Refonte identité visuelle", 210000, 55, "REJECTED"],
  [4, "Application de fidélité", 330000, 60, "EXPIRED"],
  [1, "Portail locataires", 620000, 12, "SENT"],
  [0, "Module de facturation", 280000, 4, "SENT"],
  [3, "Site e-commerce pièces auto", 410000, 2, "DRAFT"],
];

// ── Run ────────────────────────────────────────────────────────────────────
const line = (subject, amount) => [{ description: subject, quantity: 1, unitPrice: amount, unit: "forfait", position: 0 }];

console.log(`API : ${API}`);
const auth = await call("POST", "/auth/login", { email: EMAIL, password: PASSWORD });
token = auth.accessToken;
console.log(`Connecté : ${auth.user?.firstName ?? EMAIL}`);

const existing = await call("GET", "/clients?limit=100");
if ((existing.data ?? []).some((c) => c.email?.endsWith("@eyafacture.test"))) {
  console.error("Les données de démonstration existent déjà (clients *@eyafacture.test). Arrêt pour éviter les doublons.");
  process.exit(1);
}

console.log("\nClients…");
const clientIds = [];
for (const [name, city, email] of CLIENTS) {
  const c = await call("POST", "/clients", { name, email, country: "Bénin", city, companyName: name, phone: "+22901000000" });
  clientIds.push(c.id);
  console.log("  ✓", name);
}

console.log("\nDevis…");
for (const [ci, subject, amount, d, final] of QUOTES) {
  const q = await call("POST", "/quotes", { clientId: clientIds[ci], currency: "XOF", subject: `[DEMO J-${d}] ${subject}`, lineItems: line(subject, amount) });
  if (final !== "DRAFT") {
    await call("PATCH", `/quotes/${q.id}/status`, { status: "SENT" }, { soft: true });
    if (final !== "SENT") await call("PATCH", `/quotes/${q.id}/status`, { status: final }, { soft: true });
  }
  console.log(`  ✓ ${final.padEnd(8)} ${subject}`);
}

console.log("\nFactures et paiements…");
for (const [ci, subject, amount, d, scenario, pays] of INVOICES) {
  const inv = await call("POST", "/invoices", {
    clientId: clientIds[ci], currency: "XOF", subject: `[DEMO J-${d}] ${subject}`, lineItems: line(subject, amount),
    ...(scenario === "OVERDUE" ? { dueDate: daysAgo(d - 10) } : {}),
  });
  if (scenario !== "DRAFT") await call("PATCH", `/invoices/${inv.id}/status`, { status: "SENT" });
  for (const [i, p] of pays.entries()) {
    await call("POST", `/invoices/${inv.id}/payments`, {
      invoiceId: inv.id, type: pays.length > 1 && i === 0 ? "DEPOSIT" : "PAYMENT", currency: "XOF",
      amount: Math.round(amount * (p.pct / 100)),
      method: p.m, paidAt: daysAgo(p.d),
    });
  }
  if (scenario === "OVERDUE") await call("PATCH", `/invoices/${inv.id}/status`, { status: "OVERDUE" }, { soft: true });
  console.log(`  ✓ ${scenario.padEnd(8)} ${subject}`);
}

console.log("\nTerminé. Étape suivante : exécuter backdate-demo.sql pour étaler les dates sur 5 mois.");
