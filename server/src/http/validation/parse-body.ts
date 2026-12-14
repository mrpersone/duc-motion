import { ZodError, type ZodType } from "zod";
import { ValidationError } from "../../domain/errors.js";
import type { FieldErrors } from "../../domain/errors.js";

function fieldsFromZodError(error: ZodError): FieldErrors {
  const fields: FieldErrors = {};

  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "form";
    if (!fields[key]) fields[key] = issue.message;
  }

  return fields;
}

export function parseBody<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input ?? {});
  if (!result.success) {
    throw new ValidationError("Certains champs sont invalides.", fieldsFromZodError(result.error));
  }
  return result.data;
}
