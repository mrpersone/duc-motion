import type { CookieOptions, Response } from "express";
import { env, isProduction } from "../config/env.js";

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: isProduction,
  path: "/",
};

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(env.session.cookieName, token, {
    ...baseCookieOptions,
    maxAge: env.session.durationMs,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(env.session.cookieName, baseCookieOptions);
}
