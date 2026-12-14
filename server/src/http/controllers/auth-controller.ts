import type { NextFunction, Request, Response } from "express";
import type { AuthService } from "../../application/auth-service.js";
import { clearSessionCookie, setSessionCookie } from "../cookies.js";
import { loginSchema, registerSchema } from "../validation/auth-schemas.js";
import { parseBody } from "../validation/parse-body.js";

export class AuthController {
  constructor(private readonly auth: AuthService) {}

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = parseBody(registerSchema, req.body);
      const { token, user } = await this.auth.register(input);
      setSessionCookie(res, token);
      res.status(201).json({ user });
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = parseBody(loginSchema, req.body);
      const { token, user } = await this.auth.login(input);
      setSessionCookie(res, token);
      res.json({ user });
    } catch (error) {
      next(error);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.auth.logout(req.sessionToken);
      clearSessionCookie(res);
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  };

  me = (req: Request, res: Response) => {
    res.json({ user: req.user ?? null });
  };
}
