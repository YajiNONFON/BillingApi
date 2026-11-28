import z from "zod";

export const CreateClientSchema = z.object({
  name: z
    .string({ error: "Le nom est requis." })
    .min(2, "Le nom doit contenir au moins 2 caractères.")
    .max(50, "Le nom ne doit pas dépasser 50 caractères.")
    .trim(),

  email: z
    .string({ error: "L'email est requis." })
    .email("Format d'email invalide.")
    .toLowerCase()
    .trim(),

  country: z
    .string()
    .min(2, "Le pays doit contenir au moins 2 caractères.")
    .optional(),

  companyName: z
    .string()
    .max(100, "Le nom de l'entreprise ne doit pas dépasser 100 caractères.")
    .trim()
    .optional(),

  address: z
    .string()
    .max(200, "L'adresse ne doit pas dépasser 200 caractères.")
    .trim()
    .optional(),

  taxId: z
    .string()
    .max(50, "L'identifiant fiscal ne doit pas dépasser 50 caractères.")
    .trim()
    .optional(),

  taxIdLabel: z
    .string()
    .max(50, "Le libellé fiscal ne doit pas dépasser 50 caractères.")
    .trim()
    .optional(),

  postalCode: z
    .string()
    .max(20, "Le code postal ne doit pas dépasser 20 caractères.")
    .trim()
    .optional(),

  notes: z
    .string()
    .max(500, "Les notes ne doivent pas dépasser 500 caractères.")
    .trim()
    .optional(),

  city: z
    .string()
    .max(100, "La ville ne doit pas dépasser 100 caractères.")
    .trim()
    .optional(),

  phone: z
    .string()
    .regex(/^\+?[\d\s\-().]{7,20}$/, "Format de numéro de téléphone invalide.")
    .optional(),
});

export const UpdateClientSchema = CreateClientSchema.partial();

export type CreateClientDto = z.infer<typeof CreateClientSchema>;
export type UpdateClientDto = z.infer<typeof UpdateClientSchema>;
