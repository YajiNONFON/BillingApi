import {
  DepositStatus,
  DiscountType,
  InvoiceStatus,
} from "../../../../generated/prisma/enums";

export interface InvoiceLineItemResponse {
  id: string;
  invoiceId: string;
  quoteLineId: string | null;
  description: string;
  quantity: number;
  unit: string | null;
  unitPrice: number;
  taxRate: number | null;
  taxAmount: number | null;
  taxLabel: string | null;
  total: number;
  position: number;
  createdAt: Date;
}

export interface InvoiceResponse {
  id: string;
  userId: string;
  clientId: string;
  contractId: string | null;
  quoteId: string | null;
  invoiceNumber: string;
  status: InvoiceStatus;
  subject: string | null;
  notes: string | null;
  terms: string | null;
  subtotal: number;
  discountType: DiscountType | null;
  discountValue: number;
  discountAmount: number;
  taxRate: number | null;
  taxAmount: number | null;
  taxLabel: string | null;
  total: number;
  depositPercentage: number;
  depositAmount: number;
  depositDueDate: Date | null;
  depositPaidAt: Date | null;
  depositStatus: DepositStatus;
  amountPaid: number;
  amountDue: number;
  currency: string;
  issueDate: Date | null;
  dueDate: Date | null;
  sentAt: Date | null;
  paidAt: Date | null;
  pdfUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  lineItems: InvoiceLineItemResponse[];
  client: {
    id: string;
    name: string;
    email: string;
  };
  contract: {
    id: string;
    contractNumber: string;
  } | null;

  quote: {
    id: string;
    quoteNumber: string;
  } | null;

  user: {
    companyName: string;
    email: string;
    address: string | null;
    city: string | null;
    phone: string | null;
    logoUrl: string | null;
  } | null;
}

export interface InvoiceListResponse {
  data: InvoiceResponse[];
  total: number;
}

/*
 * FLOW OVERVIEW — invoice.repository.ts
 *
 * The only file in the invoice module that touches the database directly.
 * Everything goes through Prisma. Always scoped to a userId — no user can
 * ever accidentally access another user's invoices.
 *
 * - findInvoiceById: fetches a single invoice with all its related data
 *   (client, contract, quote, user info, line items). Used when we need the full picture.
 *
 * - getAllInvoice: paginated list with optional search (invoice number or subject)
 *   and status filter. Runs the query and the count in a single transaction
 *   so pagination is always accurate.
 *
 * - createInvoice: saves the invoice along with all its line items in one shot.
 *   Line item totals are computed here (quantity × unitPrice).
 *   The calculated financial fields (subtotal, tax, deposit, etc.) come pre-computed
 *   from the service — the repo just stores them.
 *
 * - updateInvoice: updates invoice fields and optionally replaces all line items.
 *   When line items are provided, the old ones are wiped and recreated from scratch
 *   (deleteMany + create) — simple and clean.
 *   Calculated fields are only updated if recalculation was triggered.
 *
 * - updateInvoiceStatus: updates the status and automatically stamps
 *   the right date field (sentAt for SENT, paidAt for PAID).
 *
 * - updateInvoiceAfterPayment: called when a payment is recorded.
 *   Updates the financial state of the invoice (amountPaid, amountDue, depositStatus)
 *   and marks it as fully paid if applicable.
 *
 * - deleteInvoice: soft delete — just sets deletedAt, nothing is actually removed.
 */
