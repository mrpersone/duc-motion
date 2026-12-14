export type FieldErrors = Record<string, string>;

export class AppError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code: string = "error",
    public readonly fields?: FieldErrors,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  constructor(message = "Les données envoyées sont invalides.", fields?: FieldErrors) {
    super(400, message, "validation_error", fields);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentification requise.") {
    super(401, message, "unauthorized");
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Action non autorisée.") {
    super(403, message, "forbidden");
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Ressource introuvable.") {
    super(404, message, "not_found");
  }
}

export class ConflictError extends AppError {
  constructor(message = "Cette ressource existe déjà.", fields?: FieldErrors) {
    super(409, message, "conflict", fields);
  }
}
