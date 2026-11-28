type LineItem = {
  quantity: number;
  unitPrice: number;
};

type DiscountType = "PERCENT" | "FIXED";

interface InvoiceResult {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  depositAmount: number;
  amountDue: number;
}

export function calculateInvoice(
  lineItems: LineItem[],
  depositPercentage: number,
  discountType: DiscountType | null,
  discountValue: number | null,
  taxRate: number | null,
  amountPaid: number = 0,
): InvoiceResult {
  const subtotal = lineItems.reduce((sum, item) => {
    const lineTotal = item.quantity * item.unitPrice;

    return sum + lineTotal;
  }, 0);

  const round = (value: number) =>
    Math.round((value + Number.EPSILON) * 100) / 100;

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

  const depositAmount = round((total * depositPercentage) / 100);
  const amountDue = round(Math.max(0, total - amountPaid));
  return {
    subtotal: round(subtotal),
    discountAmount: round(discountAmount),
    taxAmount: round(taxAmount),
    total: round(total),
    depositAmount,
    amountDue,
  };
}

/*
 * FLOW OVERVIEW — invoice-calculator.ts
 *
 * Pure math function — no database, no side effects. Just numbers in, numbers out.
 *
 * The calculation order matters:
 * 1. Subtotal — sum of all line items (quantity × unit price)
 * 2. Discount — either a percentage of the subtotal or a fixed amount.
 *    Capped at the subtotal so you can never get a negative base.
 * 3. Taxable amount — subtotal minus the discount
 * 4. Tax — applied on the taxable amount (after discount), not the raw subtotal
 * 5. Total — taxable amount + tax
 * 6. Deposit amount — a percentage of the total (e.g. 30% upfront)
 * 7. Amount due — what's still owed = total minus what's already been paid
 *
 * Everything gets rounded to 2 decimal places using a safe rounding method
 * (Number.EPSILON trick) to avoid floating point surprises like 0.1 + 0.2 = 0.30000000000000004.
 */
