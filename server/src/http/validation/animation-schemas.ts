import { z } from "zod";
import { CATEGORIES, MAX_DURATION_SEC } from "../../domain/media.js";

const category = z.enum(CATEGORIES, {
  message: "Choisissez une catégorie valide.",
});

const optionalNumber = z.preprocess(
  (value) => (value === undefined || value === null || value === "" ? null : Number(value)),
  z
    .number({ message: "La durée de l'animation est invalide." })
    .finite("La durée de l'animation est invalide.")
    .positive("La durée de l'animation est invalide.")
    .max(MAX_DURATION_SEC, `La durée maximale est de ${MAX_DURATION_SEC} secondes.`)
    .nullable(),
);

const boolean = z.preprocess(
  (value) =>
    value === undefined ? true : value === true || value === "true" || value === "on" || value === "1",
  z.boolean(),
);

export const createAnimationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Le titre doit contenir au moins 3 caractères.")
    .max(80, "Le titre ne peut pas dépasser 80 caractères."),
  description: z
    .string()
    .trim()
    .max(500, "La description ne peut pas dépasser 500 caractères.")
    .default(""),
  category,
  tags: z.string().trim().max(200, "Les tags sont trop longs.").default(""),
  durationSec: optionalNumber,
  downloadsEnabled: boolean,
});

export const listAnimationsSchema = z.object({
  category: z.string().trim().optional(),
  q: z.string().trim().max(80).optional(),
  author: z.string().trim().min(1).max(24).optional(),
  limit: z.coerce.number().int().min(1).max(48).default(12),
  offset: z.coerce.number().int().min(0).default(0),
});

export type CreateAnimationBody = z.infer<typeof createAnimationSchema>;
