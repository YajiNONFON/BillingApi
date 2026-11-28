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

export const CreateQuoteSchema = z.object({
  clientId: z.string().uuid("Identifiant client invalide."),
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
  lineItems: z
    .array(LineItemSchema)
    .min(1, "Au moins une ligne est requise."),
  validUntil: z.coerce.date().optional(),
});

export const UpdateQuoteSchema = CreateQuoteSchema.partial();

export type CreateQuoteDto = z.infer<typeof CreateQuoteSchema>;
export type UpdateQuoteDto = z.infer<typeof UpdateQuoteSchema>;
export type LineItemSchemaDto = z.infer<typeof LineItemSchema>;
