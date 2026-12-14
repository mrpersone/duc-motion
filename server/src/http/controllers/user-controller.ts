import type { NextFunction, Request, Response } from "express";
import type { UserService } from "../../application/user-service.js";
import { routeParam } from "../params.js";
import { changePasswordSchema, updateProfileSchema } from "../validation/auth-schemas.js";
import { parseBody } from "../validation/parse-body.js";

export class UserController {
  constructor(private readonly users: UserService) {}

  show = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const profile = await this.users.getPublicProfile(
        routeParam(req, "username"),
        req.user?.id,
      );
      res.json({ profile });
    } catch (error) {
      next(error);
    }
  };

  subscribe = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.users.subscribe(req.user!, routeParam(req, "username"));
      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  unsubscribe = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.users.unsubscribe(req.user!, routeParam(req, "username"));
      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  updateMe = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = parseBody(updateProfileSchema, req.body);
      const user = await this.users.updateProfile(req.user!.id, input);
      res.json({ user });
    } catch (error) {
      next(error);
    }
  };

  changePassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = parseBody(changePasswordSchema, req.body);
      await this.users.changePassword(
        req.user!.id,
        input.currentPassword,
        input.newPassword,
        req.sessionToken,
      );
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  };
}
