import type { RequestHandler } from "express";
import type { AuthService } from "../../application/auth-service.js";
import { env } from "../../config/env.js";

export function attachUser(auth: AuthService): RequestHandler {
  return async (req, _res, next) => {
    try {
      const token = req.cookies?.[env.session.cookieName] as string | undefined;
      req.sessionToken = token;
      req.user = (await auth.resolve(token)) ?? undefined;
      next();
    } catch (error) {
      next(error);
    }
  };
}
