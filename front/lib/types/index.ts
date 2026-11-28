// =====================
// AUTH TYPES
// =====================
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  companyName: string;
  taxId: string | null;
  taxIdLabel: string | null;
  vatNumber: string | null;
  country: string;
  address: string | null;
  city: string | null;
  postalCode: string | null;
  phone: string | null;
  logoUrl: string | null;
  acceptTerms: boolean;
  role: "USER" | "ADMIN";
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  companyName: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
  logoUrl?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
  confirmPassword: string;
}

// =====================
// CLIENT TYPES
// =====================
export interface Client {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string | null;
  companyName: string | null;
  taxId: string | null;
  taxIdLabel: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
  country: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClientRequest {
  name: string;
  email: string;
  phone?: string;
  companyName?: string;
  taxId?: string;
  taxIdLabel?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  notes?: string;
}

export interface UpdateClientRequest extends Partial<CreateClientRequest> {}

// =====================
// QUOTE LINE ITEM TYPES
// =====================
export type QuoteStatus =
  | "DRAFT"
  | "SENT"
  | "ACCEPTED"
  | "REJECTED"
  | "EXPIRED"
  | "CANCELLED";
export type DiscountType = "PERCENT" | "FIXED";

export interface QuoteLineItem {
  id: string;
  quoteId: string;
  description: string;
  quantity: number;
  unit: string | null;
  unitPrice: number;
  taxRate: number | null;
  taxAmount: number | null;
  taxLabel: string | null;
  total: number;
  position: number;
  createdAt: string;
}

// =====================
// QUOTE TYPES
// =====================
export interface Quote {
  id: string;
  userId: string;
  clientId: string;
  quoteNumber: string;
  status: QuoteStatus;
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
  currency: string;
  validUntil: string | null;
  sentAt: string | null;
  acceptedAt: string | null;
  rejectedAt: string | null;
  pdfUrl: string | null;
  createdAt: string;
  updatedAt: string;
  client: { id: string; name: string; email: string };
  lineItems: QuoteLineItem[];
}

export interface CreateQuoteRequest {
  clientId: string;
  currency: string;
  lineItems: Omit<
    QuoteLineItem,
    "id" | "quoteId" | "taxAmount" | "total" | "createdAt"
  >[];
  subject?: string;
  notes?: string;
  terms?: string;
  taxRate?: number;
  taxLabel?: string;
  discountType?: DiscountType;
  discountValue?: number;
  validUntil?: string;
}

export interface UpdateQuoteRequest extends Partial<CreateQuoteRequest> {}

// =====================
// CONTRACT TYPES
// =====================
export type ContractStatus = "DRAFT" | "SENT" | "SIGNED" | "CANCELLED";

export interface Contract {
  id: string;
  userId: string;
  clientId: string;
  quoteId: string;
  contractNumber: string;
  status: ContractStatus;
  title: string;

  // Contenu
  description: string | null;
  content: string | null;
  terms: string | null;

  // Dates
  startDate: string | null;
  endDate: string | null;
  signedAt: string | null;
  sentAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;

  // Fichiers
  signatureUrl: string | null;
  pdfUrl: string | null;

  // Paiement
  currency: string;
  depositAmount: number | null;
  balanceAmount: number | null;

  // Prestation
  deliveryDelay: string | null;
  deliverables: string[];
  issuedAt: string | null;

  // Maintenance
  maintenanceDuration: string | null;
  maintenanceTerms: string | null;

  // Droits
  portfolioRight: boolean;

  client: {
    id: string;
    name: string;
    email: string;
    address?: string | null;
  };

  user: {
    companyName: string;
    email: string;
    address: string | null;
    city: string | null;
    phone: string | null;
    logoUrl: string | null;
    //signatureUrl: string | null;
  } | null;
}

export interface CreateContractRequest {
  quoteId: string;
  title: string;
  description?: string;
  content?: string;
  terms?: string;
  startDate?: string;
  endDate?: string;
  // Paiement
  currency?: string;
  depositAmount?: number;
  balanceAmount?: number;
  // Prestation
  deliveryDelay?: string;
  deliverables?: string[];
  issuedAt?: string;
  // Maintenance
  maintenanceDuration?: string;
  maintenanceTerms?: string;
  // Droits
  portfolioRight?: boolean;
}

export interface UpdateContractRequest extends Partial<
  Omit<CreateContractRequest, "quoteId">
> {}

// =====================
// INVOICE LINE ITEM TYPES
// =====================
export interface InvoiceLineItem {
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
  createdAt: string;
}

// =====================
// INVOICE TYPES
// =====================
export type InvoiceStatus =
  | "DRAFT"
  | "SENT"
  | "PARTIALLY_PAID"
  | "PAID"
  | "OVERDUE"
  | "CANCELLED";
export type DepositStatus = "PENDING" | "PAID";

export interface Invoice {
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
  depositDueDate: string | null;
  depositPaidAt: string | null;
  depositStatus: DepositStatus;
  amountPaid: number;
  amountDue: number;
  currency: string;
  issueDate: string;
  dueDate: string | null;
  sentAt: string | null;
  paidAt: string | null;
  pdfUrl: string | null;
  createdAt: string;
  updatedAt: string;
  client: { id: string; name: string; email: string };
  contract: { id: string; contractNumber: string } | null;
  quote: { id: string; quoteNumber: string } | null;
  lineItems: InvoiceLineItem[];
}

export interface CreateInvoiceRequest {
  clientId: string;
  currency: string;
  lineItems: Omit<
    InvoiceLineItem,
    "id" | "invoiceId" | "quoteLineId" | "taxAmount" | "total" | "createdAt"
  >[];
  contractId?: string;
  quoteId?: string;
  subject?: string;
  notes?: string;
  terms?: string;
  taxRate?: number;
  taxLabel?: string;
  discountType?: DiscountType;
  discountValue?: number;
  depositPercentage?: number;
  dueDate?: string;
}

export interface UpdateInvoiceRequest extends Partial<CreateInvoiceRequest> {}

// =====================
// PAYMENT TYPES
// =====================
export type PaymentType = "DEPOSIT" | "PAYMENT";
export type PaymentMethod =
  | "BANK_TRANSFER"
  | "MOBILE_MONEY"
  | "CARD"
  | "CHECK"
  | "CASH"
  | "OTHER";

export interface Payment {
  id: string;
  invoiceId: string;
  type: PaymentType;
  amount: number;
  currency: string;
  method: PaymentMethod | null;
  reference: string | null;
  notes: string | null;
  paidAt: string;
  createdAt: string;
  invoice: { id: string; invoiceNumber: string };
}

export interface CreatePaymentRequest {
  invoiceId: string;
  type: PaymentType;
  currency: string;
  amount: number;
  paidAt: string;
  method?: PaymentMethod;
  reference?: string;
  notes?: string;
}

// =====================
// RECEIPT TYPES
// =====================
export interface Receipt {
  id: string;
  userId: string;
  clientId: string;
  invoiceId: string;
  receiptNumber: string;
  total: number;
  currency: string;
  issuedAt: string;
  pdfUrl: string | null;
  createdAt: string;
  client: { id: string; name: string; email: string };
  invoice: { id: string; invoiceNumber: string };
}

// =====================
// AUDIT LOG TYPES
// =====================
export type AuditAction =
  | "CREATED"
  | "UPDATED"
  | "STATUS_CHANGED"
  | "PDF_GENERATED"
  | "SENT"
  | "SIGNED"
  | "DELETED";
export type AuditEntityType =
  | "USER"
  | "CLIENT"
  | "QUOTE"
  | "CONTRACT"
  | "INVOICE"
  | "PAYMENT"
  | "RECEIPT";

export interface AuditLog {
  id: string;
  userId: string | null;
  entityType: AuditEntityType;
  entityId: string;
  action: AuditAction;
  oldData: Record<string, unknown> | null;
  newData: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string;
  user: { id: string; firstName: string; lastName: string } | null;
}

// Ajoute à la fin de lib/types/index.ts
export interface ConfirmDialogState {
  isOpen: boolean;
  title: string;
  description: string;
  action: () => void | Promise<void>;
  actionLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  isDangerous?: boolean;
}

// =====================
// PAGINATION
// =====================

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}
