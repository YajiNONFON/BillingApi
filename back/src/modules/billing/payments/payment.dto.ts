import z from "zod";

export const CreatePaymentSchema = z.object({
  invoiceId: z.string().uuid("Identifiant client invalide."),
  type: z.enum(["DEPOSIT", "PAYMENT"]),
  currency: z.string().min(3).max(3),
  amount: z.number().positive("Le montant doit être positif."),
  method: z
    .enum(["BANK_TRANSFER", "MOBILE_MONEY", "CARD", "CHECK", "CASH", "OTHER"])
    .optional(),

  notes: z
    .string()
    .max(500, "Les notes ne doivent pas dépasser 500 caractères.")
    .trim()
    .optional(),

  reference: z
    .string()
    .max(100, "La référence ne doit pas dépasser 100 caractères.")
    .trim()
    .optional(),

  paidAt: z.coerce.date(),
});

export type CreatePaymentDto = z.infer<typeof CreatePaymentSchema>;
