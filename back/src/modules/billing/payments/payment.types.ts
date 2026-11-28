import {
  DepositStatus,
  InvoiceStatus,
  PaymentMethod,
  PaymentType,
} from "../../../../generated/prisma/enums";

export interface PaymentResponse {
  id: string;
  invoiceId: string;
  type: PaymentType;
  currency: string;
  amount: number;
  method: PaymentMethod | null;
  notes: string | null;
  reference: string | null;
  paidAt: Date;
  createdAt: Date;

  invoice: {
    id: string;
    invoiceNumber: string;
  };
}

export interface PaymentListResponse {
  data: PaymentResponse[];
  total: number;
}

export interface InvoiceForPayment {
  id: string;
  status: InvoiceStatus;
  depositStatus: DepositStatus;
  amountDue: number;
  amountPaid: number;
  total: number;
}
