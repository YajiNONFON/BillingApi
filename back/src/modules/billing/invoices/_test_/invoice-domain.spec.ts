import { calculateInvoice } from "../domain/invoice-calculator";
import { calculateDueDate } from "../domain/due-date-calculator";
import { invoiceStateMachine } from "../domain/invoice-state-machine";
import { BadRequestException } from "../../../../shared/errors/http-errors";

describe("calculateInvoice", () => {
  const lines = [
    { quantity: 2, unitPrice: 50_000 },
    { quantity: 1, unitPrice: 25_000 },
  ];

  it("calcule le sous-total, la TVA et le total", () => {
    const r = calculateInvoice(lines, 0, null, null, 18);
    expect(r.subtotal).toBe(125_000);
    expect(r.taxAmount).toBe(22_500);
    expect(r.total).toBe(147_500);
  });

  it("applique la remise en pourcentage AVANT la taxe", () => {
    const r = calculateInvoice(lines, 0, "PERCENT", 10, 18);
    expect(r.discountAmount).toBe(12_500);
    expect(r.taxAmount).toBe(20_250);
    expect(r.total).toBe(132_750);
  });

  it("plafonne une remise fixe au sous-total (jamais de total négatif)", () => {
    const r = calculateInvoice(lines, 0, "FIXED", 999_999, 18);
    expect(r.discountAmount).toBe(125_000);
    expect(r.total).toBe(0);
  });

  it("calcule l'acompte et le reste à payer", () => {
    const r = calculateInvoice(lines, 30, null, null, null, 50_000);
    expect(r.depositAmount).toBe(37_500);
    expect(r.amountDue).toBe(75_000);
  });

  it("n'expose pas d'erreur de virgule flottante (0,1 × 3)", () => {
    const r = calculateInvoice([{ quantity: 3, unitPrice: 0.1 }], 0, null, null, null);
    expect(r.subtotal).toBe(0.3);
  });

  it("le reste à payer ne devient jamais négatif", () => {
    const r = calculateInvoice(lines, 0, null, null, null, 500_000);
    expect(r.amountDue).toBe(0);
  });
});

describe("calculateDueDate", () => {
  it("ajoute 30 jours par défaut", () => {
    const issue = new Date("2026-01-01T12:00:00Z");
    expect(calculateDueDate(issue).toISOString().slice(0, 10)).toBe("2026-01-31");
  });

  it("respecte une échéance fournie", () => {
    const due = new Date("2026-03-15T00:00:00Z");
    expect(calculateDueDate(new Date(), due)).toBe(due);
  });
});

describe("invoiceStateMachine", () => {
  it.each([
    ["DRAFT", "SENT"],
    ["SENT", "PAID"],
    ["SENT", "PARTIALLY_PAID"],
    ["SENT", "OVERDUE"],
    ["OVERDUE", "PAID"],
  ] as const)("autorise %s → %s", (from, to) => {
    expect(() => invoiceStateMachine.assertTransitionAllowed(from, to)).not.toThrow();
  });

  it.each([
    ["DRAFT", "PAID"],
    ["PAID", "SENT"],
    ["CANCELLED", "DRAFT"],
  ] as const)("refuse %s → %s", (from, to) => {
    expect(() => invoiceStateMachine.assertTransitionAllowed(from, to)).toThrow(
      BadRequestException,
    );
  });

  it("explique l'erreur en français avec le libellé du statut", () => {
    expect(() => invoiceStateMachine.assertTransitionAllowed("PAID", "SENT")).toThrow(
      /Payée/,
    );
  });
});
