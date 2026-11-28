import { DiscountType, QuoteStatus } from "../../../../generated/prisma/enums";

export interface QuoteLineItemResponse {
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
  createdAt: Date;
}

export interface QuoteResponse {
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
  validUntil: Date | null;
  sentAt: Date | null;
  acceptedAt: Date | null;
  rejectedAt: Date | null;
  pdfUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  lineItems: QuoteLineItemResponse[];
  client: {
    id: string;
    name: string;
    email: string;
    address: string;
  };

  user: {
    companyName: string;
    email: string;
    address: string | null;
    city: string | null;
    phone: string | null;
    logoUrl: string | null;
  } | null;
}

export interface QuoteListResponse {
  data: QuoteResponse[];
  total: number;
}
