type LineItem = {
  quantity: number;
  unitPrice: number;
};

type DiscountType = "PERCENT" | "FIXED";

interface QuoteResult {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
}

export function calculateQuote(
  lineItems: LineItem[],
  discountType: DiscountType | null,
  discountValue: number | null,
  taxRate: number | null,
): QuoteResult {
  const subtotal = lineItems.reduce((sum, item) => {
    const lineTotal = item.quantity * item.unitPrice;

    return sum + lineTotal;
  }, 0);

  let discountAmount = 0;

  if (discountType && discountValue) {
    if (discountType === "PERCENT") {
      discountAmount = subtotal * (discountValue / 100);
    }
    if (discountType === "FIXED") {
      discountAmount = discountValue;
    }
  }

  discountAmount = Math.min(discountAmount, subtotal);

  const taxableAmount = subtotal - discountAmount;

  const taxAmount = taxRate ? taxableAmount * (taxRate / 100) : 0;

  const total = taxableAmount + taxAmount;

  const round = (value: number) =>
    Math.round((value + Number.EPSILON) * 100) / 100;

  return {
    subtotal: round(subtotal),
    discountAmount: round(discountAmount),
    taxAmount: round(taxAmount),
    total: round(total),
  };
}

/*
 * FLOW OVERVIEW — quote-calculator.ts
 *
 * Same pure math logic as invoice-calculator, but simpler —
 * no deposit, no amountDue, no amountPaid to track. Just the base financials.
 *
 * Calculation order:
 * 1. Subtotal — sum of all line items (quantity × unitPrice)
 * 2. Discount — percentage of subtotal or fixed amount.
 *    Capped at the subtotal so the taxable base never goes negative.
 * 3. Taxable amount — subtotal minus discount
 * 4. Tax — applied on the taxable amount, not the raw subtotal
 * 5. Total — taxable amount + tax
 *
 * Everything rounded to 2 decimal places with the Number.EPSILON trick.
 * No side effects, no database — just numbers in, numbers out.
 */
