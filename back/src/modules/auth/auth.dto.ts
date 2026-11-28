import { z } from "zod";

export const RegisterSchema = z
  .object({
    firstName: z
      .string({ error: "Le prénom est requis." })
      .min(2, "Le prénom doit contenir au moins 2 caractères.")
      .max(50, "Le prénom ne doit pas dépasser 50 caractères.")
      .trim(),

    lastName: z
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
      .string({ error: "Le pays est requis." })
      .min(2, "Le pays est requis."),

    companyName: z
      .string({ error: "Le nom de l'entreprise est requis." })
      .max(100, "Le nom de l'entreprise ne doit pas dépasser 100 caractères.")
      .trim(),

    address: z
      .string()
      .max(200, "L'adresse ne doit pas dépasser 200 caractères.")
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

    logoUrl: z.string().url("URL du logo invalide.").optional(),

    password: z
      .string({ error: "Le mot de passe est requis." })
      .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
      .max(72, "Le mot de passe ne doit pas dépasser 72 caractères.") // bcrypt limit
      .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une majuscule.")
      .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre."),

    confirmPassword: z.string({ error: "La confirmation du mot de passe est requise." }),

    acceptTerms: z.literal(true, {
      error: "Vous devez accepter les conditions d'utilisation.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

//LOGIN

export const LoginSchema = z.object({
  email: z
    .string({ error: "L'email est requis." })
    .email("Format d'email invalide.")
    .toLowerCase()
    .trim(),

  password: z
    .string({ error: "Le mot de passe est requis." })
    .min(1, "Le mot de passe est requis."),
});

// FORGOT PASSWORD

export const ForgotPasswordSchema = z.object({
  email: z
    .string({ error: "L'email est requis." })
    .email("Format d'email invalide.")
    .toLowerCase()
    .trim(),
});

// RESET PASSWORD

export const ResetPasswordSchema = z
  .object({
    token: z.string({ error: "Le jeton est requis." }).min(1, "Le jeton est requis."),

    password: z
      .string({ error: "Le mot de passe est requis." })
      .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
      .max(72, "Le mot de passe ne doit pas dépasser 72 caractères.")
      .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une majuscule.")
      .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre."),

    confirmPassword: z.string({ error: "La confirmation du mot de passe est requise." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  });

// CHANGE PASSWORD

export const ChangePasswordSchema = z
  .object({
    currentPassword: z
      .string({ error: "Le mot de passe actuel est requis." })
      .min(1, "Le mot de passe actuel est requis."),

    newPassword: z
      .string({ error: "Le nouveau mot de passe est requis." })
      .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
      .max(72, "Le mot de passe ne doit pas dépasser 72 caractères.")
      .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une majuscule.")
      .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre."),

    confirmPassword: z.string({ error: "La confirmation du mot de passe est requise." }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "Le nouveau mot de passe doit être différent de l'actuel.",
    path: ["newPassword"],
  });

// UPDATE PROFILE

export const UpdateProfileSchema = z.object({
  firstName: z.string().min(2).max(50).trim().optional(),
  lastName: z.string().min(2).max(50).trim().optional(),
  companyName: z.string().max(100).trim().optional(),
  taxId: z.string().max(50).trim().optional(),
  taxIdLabel: z.string().max(50).trim().optional(),
  vatNumber: z.string().max(50).trim().optional(),
  address: z.string().max(200).trim().optional(),
  city: z.string().max(100).trim().optional(),
  postalCode: z.string().max(20).trim().optional(),
  country: z.string().min(2).optional(),
  phone: z
    .string()
    .regex(/^\+?[\d\s\-().]{7,20}$/, "Format de numéro de téléphone invalide.")
    .optional(),
  logoUrl: z.string().url("URL invalide.").optional(),
});

export type RegisterDto = z.infer<typeof RegisterSchema>;
export type LoginDto = z.infer<typeof LoginSchema>;
export type ForgotPasswordDto = z.infer<typeof ForgotPasswordSchema>;
export type ResetPasswordDto = z.infer<typeof ResetPasswordSchema>;
export type ChangePasswordDto = z.infer<typeof ChangePasswordSchema>;
export type UpdateProfileDto = z.infer<typeof UpdateProfileSchema>;
