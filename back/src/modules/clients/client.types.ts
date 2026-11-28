// src/modules/clients/client.types.ts

export interface ClientResponse {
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
  createdAt: Date;
  updatedAt: Date;
}

export interface ClientListResponse {
  data: ClientResponse[];
  total: number;
}
