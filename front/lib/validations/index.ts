import { z } from "zod";

// =====================
// AUTH SCHEMAS
// =====================
export const loginSchema = z.object({
  email: z.string().email("Adresse email invalide."),
  password: z.string().min(8, "Au moins 8 caractères."),
});

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .min(2, "Le prénom doit contenir au moins 2 caractères.")
      .max(100)
      .trim(),
    lastName: z
      .string()
      .min(2, "Le nom doit contenir au moins 2 caractères.")
      .max(100)
      .trim(),
    email: z.string().email("Adresse email invalide."),
    country: z.string().min(2, "Le pays est requis."),
    companyName: z
      .string()
      .min(2, "Le nom de l’entreprise doit contenir au moins 2 caractères.")
      .max(100)
      .trim(),
    password: z
      .string()
      .min(8, "Au moins 8 caractères.")
      .regex(/[A-Z]/, "Au moins une majuscule.")
      .regex(/[0-9]/, "Au moins un chiffre."),
    confirmPassword: z.string(),
    acceptTerms: z
      .boolean()
      .refine((val) => val === true, "Vous devez accepter les conditions."),
    logoUrl: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email("Adresse email invalide."),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Au moins 8 caractères."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

// =====================
// CLIENT SCHEMAS
// =====================
export const createClientSchema = z.object({
  name: z.string().min(2, "Le nom doit contenir au moins 2 caractères.").max(100),
  email: z.string().email("Adresse email invalide."),
  phone: z.string().optional(),
  companyName: z.string().optional(),
  taxId: z.string().optional(),
  taxIdLabel: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
  notes: z.string().optional(),
});

export const clientSchema = createClientSchema;
export const updateClientSchema = createClientSchema.partial();

// =====================
// LINE ITEM SCHEMA
// =====================
export const lineItemSchema = z.object({
  description: z.string().min(1, "La description est requise.").trim(),
  quantity: z.number().positive("La quantité doit être positive."),
  unitPrice: z.number().min(0, "Le prix unitaire doit être positif."),
  unit: z.string().optional(),
  taxRate: z.number().min(0).max(100).optional(),
  taxLabel: z.string().optional(),
  position: z.number().int().default(0),
});

// =====================
// QUOTE SCHEMAS
// =====================

export const createQuoteSchema = z.object({
  clientId: z.string().uuid("Client invalide."),
  currency: z.string().length(3, "La devise doit comporter 3 lettres."),
  lineItems: z
    .array(lineItemSchema)
    .min(1, "Ajoutez au moins une ligne."),
  subject: z.string().min(2).max(200).trim().optional(),
  notes: z.string().max(500).optional(),
  terms: z.string().max(500).optional(),
  taxRate: z.number().min(0).max(100).optional(),
  taxLabel: z.string().max(50).optional(),
  discountType: z.enum(["PERCENT", "FIXED"]).optional(),
  discountValue: z.number().min(0).optional(),
  validUntil: z.coerce.date().optional(),
});

export const quoteSchema = createQuoteSchema;

export const updateQuoteSchema = createQuoteSchema.partial().extend({
  status: z
    .enum(["DRAFT", "SENT", "ACCEPTED", "REJECTED", "EXPIRED", "CANCELLED"])
    .optional(),
});

// =====================
// CONTRACT SCHEMAS
// =====================
export const createContractSchema = z.object({
  quoteId: z.string().min(1, "Choisissez un devis."),
  title: z.string().min(1, "Le titre est requis.").max(255),
  content: z.string().optional(),
  terms: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export const contractSchema = createContractSchema;

export const updateContractSchema = createContractSchema.partial().extend({
  status: z.enum(["DRAFT", "SENT", "SIGNED", "CANCELLED"]).optional(),
});

// =====================
// INVOICE SCHEMAS
// =====================
export const createInvoiceSchema = z.object({
  clientId: z.string().min(1, "Choisissez un client."),
  currency: z.string().length(3, "La devise doit comporter 3 lettres."),
  lineItems: z
    .array(lineItemSchema)
    .min(1, "Ajoutez au moins une ligne."),
  contractId: z.string().optional(),
  quoteId: z.string().optional(),
  depositPercentage: z.number().min(0).max(100).optional(),
  dueDate: z.string().optional(),
  notes: z.string().optional(),
  terms: z.string().optional(),
  taxRate: z.number().min(0).max(100).optional(), // ← manquait
  taxLabel: z.string().optional(), // ← manquait
  discountType: z.enum(["PERCENT", "FIXED"]).optional(),
  discountValue: z.number().min(0).optional(),
});

export const invoiceSchema = createInvoiceSchema;

export const updateInvoiceSchema = createInvoiceSchema.partial().extend({
  status: z
    .enum(["DRAFT", "SENT", "PARTIALLY_PAID", "PAID", "OVERDUE", "CANCELLED"])
    .optional(),
});

// =====================
// PAYMENT SCHEMAS
// =====================
export const createPaymentSchema = z.object({
  invoiceId: z.string().min(1, "Choisissez une facture."),
  type: z.enum(["DEPOSIT", "PAYMENT"]),
  method: z
    .enum(["BANK_TRANSFER", "MOBILE_MONEY", "CARD", "CHECK", "CASH", "OTHER"])
    .optional(),
  currency: z.string().length(3, "La devise doit comporter 3 lettres."),
  amount: z.number().positive("Le montant doit être supérieur à 0"),
  paidAt: z.string().optional(),
  reference: z.string().optional(),
  notes: z.string().optional(),
});

export const paymentSchema = createPaymentSchema;

// =====================
// FORM HELPER TYPES
// =====================
// Shorter type aliases for forms
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ClientInput = z.infer<typeof createClientSchema>;
export type QuoteInput = z.infer<typeof createQuoteSchema>;
export type ContractInput = z.infer<typeof createContractSchema>;
export type InvoiceInput = z.infer<typeof createInvoiceSchema>;
export type PaymentInput = z.infer<typeof createPaymentSchema>;
