import z from "zod";

const LineItemSchema = z.object({
  description: z.string().min(1, "La description est requise.").trim(),
  quantity: z.number().positive("La quantité doit être positive."),
  unitPrice: z.number().min(0, "Le prix unitaire doit être positif."),
  unit: z.string().optional(),
  taxRate: z.number().min(0).max(100).optional(),
  taxLabel: z.string().optional(),
  position: z.number().int().default(0),
});

export const CreateInvoiceSchema = z.object({
  clientId: z.string().uuid("Identifiant client invalide."),
  contractId: z.string().uuid("Identifiant contrat invalide.").optional(),
  quoteId: z.string().uuid("Identifiant devis invalide.").optional(),
  subject: z
    .string()
    .min(2, "L'objet doit contenir au moins 2 caractères.")
    .max(200, "L'objet ne doit pas dépasser 200 caractères.")
    .trim()
    .optional(),

  notes: z
    .string()
    .max(500, "Les notes ne doivent pas dépasser 500 caractères.")
    .trim()
    .optional(),

  terms: z
    .string()
    .max(500, "Les conditions ne doivent pas dépasser 500 caractères.")
    .trim()
    .optional(),

  discountType: z.enum(["PERCENT", "FIXED"]).optional(),
  discountValue: z.number().min(0).optional(),

  taxRate: z.number().min(0).max(100).optional(),
  taxLabel: z.string().max(50).optional(),
  currency: z.string().min(3).max(3),
  depositPercentage: z.number().min(0).max(100).optional(),
  lineItems: z
    .array(LineItemSchema)
    .min(1, "Au moins une ligne est requise."),
  dueDate: z.coerce.date().optional(),
});

export const UpdateInvoiceSchema = z.object({
  subject: z.string().min(2).max(200).trim().optional(),
  notes: z.string().max(500).trim().optional(),
  terms: z.string().max(500).trim().optional(),
  discountType: z.enum(["PERCENT", "FIXED"]).optional(),
  discountValue: z.number().min(0).optional(),
  taxRate: z.number().min(0).max(100).optional(),
  currency: z.string().min(3).max(3),
  taxLabel: z.string().max(50).optional(),
  dueDate: z.coerce.date().optional(),
  depositPercentage: z.number().min(0).max(100).optional(),
  lineItems: z.array(LineItemSchema).min(1).optional(),
});

export type CreateInvoiceDto = z.infer<typeof CreateInvoiceSchema>;
export type UpdateInvoiceDto = z.infer<typeof UpdateInvoiceSchema>;
export type LineItemSchemaDto = z.infer<typeof LineItemSchema>;
