import z from "zod";

export const CreateContractSchema = z
  .object({
    quoteId: z.string().uuid("Identifiant devis invalide."),

    title: z
      .string()
      .min(2, "Le titre doit contenir au moins 2 caractères.")
      .max(200, "Le titre ne doit pas dépasser 200 caractères.")
      .trim(),

    description: z
      .string()
      .max(2000, "La description ne doit pas dépasser 2000 caractères.")
      .trim()
      .optional(),

    content: z
      .string()
      .max(10000, "Le contenu ne doit pas dépasser 10 000 caractères.")
      .trim()
      .optional(),

    terms: z
      .string()
      .max(500, "Les conditions ne doivent pas dépasser 500 caractères.")
      .trim()
      .optional(),

    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),

    currency: z.string().default("XOF"),
    depositAmount: z.number().min(0).optional(),
    balanceAmount: z.number().min(0).optional(),

    deliveryDelay: z
      .string()
      .max(100, "Le délai de livraison ne doit pas dépasser 100 caractères.")
      .trim()
      .optional(),
    deliverables: z.array(z.string().trim()).optional(),
    issuedAt: z
      .string()
      .max(200, "Le lieu d'émission ne doit pas dépasser 200 caractères.")
      .trim()
      .optional(),

    maintenanceDuration: z
      .string()
      .max(100, "La durée de maintenance ne doit pas dépasser 100 caractères.")
      .trim()
      .optional(),
    maintenanceTerms: z
      .string()
      .max(500, "Les conditions de maintenance ne doivent pas dépasser 500 caractères.")
      .trim()
      .optional(),

    portfolioRight: z.boolean().default(true),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.endDate > data.startDate;
      }
      return true;
    },
    {
      message: "La date de fin doit être postérieure à la date de début.",
      path: ["endDate"],
    },
  );

export const UpdateContractSchema = z
  .object({
    title: z
      .string()
      .min(2, "Le titre doit contenir au moins 2 caractères.")
      .max(200, "Le titre ne doit pas dépasser 200 caractères.")
      .trim()
      .optional(),

    description: z
      .string()
      .max(2000, "La description ne doit pas dépasser 2000 caractères.")
      .trim()
      .optional(),

    content: z
      .string()
      .max(10000, "Le contenu ne doit pas dépasser 10 000 caractères.")
      .trim()
      .optional(),

    terms: z
      .string()
      .max(500, "Les conditions ne doivent pas dépasser 500 caractères.")
      .trim()
      .optional(),

    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),

    currency: z.string().optional(),
    depositAmount: z.number().min(0).optional(),
    balanceAmount: z.number().min(0).optional(),

    deliveryDelay: z.string().max(100).trim().optional(),
    deliverables: z.array(z.string().trim()).optional(),
    issuedAt: z.string().max(200).trim().optional(),

    maintenanceDuration: z.string().max(100).trim().optional(),
    maintenanceTerms: z.string().max(500).trim().optional(),

    portfolioRight: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.endDate > data.startDate;
      }
      return true;
    },
    {
      message: "La date de fin doit être postérieure à la date de début.",
      path: ["endDate"],
    },
  );

export type CreateContractDto = z.infer<typeof CreateContractSchema>;
export type UpdateContractDto = z.infer<typeof UpdateContractSchema>;
