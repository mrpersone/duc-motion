import type { ErrorRequestHandler } from "express";
import { AppError } from "../../domain/errors.js";
import { isProduction } from "../../config/env.js";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.status).json({
      error: {
        message: error.message,
        code: error.code,
        ...(error.fields ? { fields: error.fields } : {}),
      },
    });
    return;
  }

  if (!isProduction) {
    console.error(error);
  }

  res.status(500).json({
    error: {
      message: "Une erreur interne est survenue.",
      code: "internal_error",
    },
  });
};
