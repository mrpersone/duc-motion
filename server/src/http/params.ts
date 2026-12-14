import type { Request } from "express";
import { ValidationError } from "../domain/errors.js";

/**
 * Express 5 type les paramètres de route en `string | string[] | undefined`.
 * Ce helper isole l'extraction et garantit une valeur unique.
 */
export function routeParam(req: Request, name: string): string {
  const value = req.params[name];
  const single = Array.isArray(value) ? value[0] : value;

  if (!single) {
    throw new ValidationError("Requête invalide.");
  }

  return single;
}
