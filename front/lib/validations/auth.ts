import { z } from "zod";

export const emailField = z
  .string()
  .trim()
  .min(1, "L’email est requis.")
  .email("Format d’email invalide.");

export const passwordRules = z
  .string()
  .min(8, "Au moins 8 caractères.")
  .max(72, "72 caractères maximum.")
  .regex(/[A-Z]/, "Au moins une majuscule.")
  .regex(/\d/, "Au moins un chiffre.");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Le mot de passe est requis."),
});

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(2, "Au moins 2 caractères.").max(50),
    lastName: z.string().trim().min(2, "Au moins 2 caractères.").max(50),
    email: emailField,
    companyName: z.string().trim().min(2, "Le nom de l’entreprise est requis.").max(100),
    country: z.string().trim().min(2, "Le pays est requis."),
    password: passwordRules,
    confirmPassword: z.string().min(1, "Confirmez le mot de passe."),
    acceptTerms: z.boolean().refine((v) => v, "Vous devez accepter les conditions d’utilisation."),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les mots de passe ne correspondent pas.",
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Saisissez votre mot de passe actuel."),
    newPassword: passwordRules,
    confirmPassword: z.string().min(1, "Confirmez le nouveau mot de passe."),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les mots de passe ne correspondent pas.",
  })
  .refine((d) => d.newPassword !== d.currentPassword, {
    path: ["newPassword"],
    message: "Le nouveau mot de passe doit être différent de l’actuel.",
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
