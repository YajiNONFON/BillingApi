import { ContractStatus } from "../../../../generated/prisma/enums";

export interface ContractResponse {
  id: string;
  userId: string;
  clientId: string;
  quoteId: string;
  contractNumber: string;
  status: ContractStatus;
  title: string;

  description: string | null;
  content: string | null;
  terms: string | null;

  signedAt: Date | null;
  sentAt: Date | null;
  startDate: Date | null;
  endDate: Date | null;
  createdAt: Date;
  updatedAt: Date;

  pdfUrl: string | null;
  signatureUrl: string | null;

  currency: string;
  depositAmount: number | null;
  balanceAmount: number | null;

  deliveryDelay: string | null;
  deliverables: string[];
  issuedAt: string | null;

  maintenanceDuration: string | null;
  maintenanceTerms: string | null;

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

export interface ContractListResponse {
  data: ContractResponse[];
  total: number;
}
