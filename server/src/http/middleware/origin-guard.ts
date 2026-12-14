import type { RequestHandler } from "express";
import { ForbiddenError } from "../../domain/errors.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function originGuard(allowedOrigin: string): RequestHandler {
  return (req, _res, next) => {
    if (SAFE_METHODS.has(req.method)) {
      next();
      return;
    }

    const origin = req.get("origin");
    if (!origin || origin !== allowedOrigin) {
      next(new ForbiddenError("Origine de la requête non autorisée."));
      return;
    }

    next();
  };
}
