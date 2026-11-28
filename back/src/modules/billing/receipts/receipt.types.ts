export interface ReceiptLineItemResponse {
  id: string;
  description: string;
  quantity: number;
  unit: string | null;
  unitPrice: number;
  total: number;
}

export interface ReceiptResponse {
  id: string;
  userId: string;
  clientId: string;
  invoiceId: string;
  receiptNumber: string;
  total: number;
  currency: string;
  pdfUrl: string | null;
  issuedAt: Date;
  createdAt: Date;

  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    companyName: string;
    address: string | null;
    city: string | null;
    phone: string | null;
    logoUrl: string | null;
  };

  client: {
    id: string;
    name: string;
    email: string;
  };

  invoice: {
    id: string;
    invoiceNumber: string;
    lineItems: ReceiptLineItemResponse[];
  };
}

export interface ReceiptListResponse {
  data: ReceiptResponse[];
  total: number;
}
