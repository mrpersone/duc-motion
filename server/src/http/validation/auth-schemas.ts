import { z } from "zod";

const username = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Le pseudo doit contenir au moins 3 caractères.")
  .max(24, "Le pseudo ne peut pas dépasser 24 caractères.")
  .regex(
    /^[a-z0-9._-]+$/,
    "Le pseudo ne peut contenir que des lettres, chiffres, points, tirets et underscores.",
  );

const email = z
  .string()
  .trim()
  .toLowerCase()
  .email("Adresse email invalide.");

const password = z
  .string()
  .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
  .max(72, "Le mot de passe ne peut pas dépasser 72 caractères.");

export const registerSchema = z.object({
  username,
  email,
  password,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Le mot de passe est requis."),
});

export const updateProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, "Le nom affiché est requis.")
    .max(50, "Le nom affiché ne peut pas dépasser 50 caractères."),
  bio: z
    .string()
    .trim()
    .max(300, "La bio ne peut pas dépasser 300 caractères.")
    .default(""),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Le mot de passe actuel est requis."),
  newPassword: password,
});
