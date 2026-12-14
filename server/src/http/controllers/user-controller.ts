import type { NextFunction, Request, Response } from "express";
import type { UserService } from "../../application/user-service.js";
import { changePasswordSchema, updateProfileSchema } from "../validation/auth-schemas.js";
import { parseBody } from "../validation/parse-body.js";

export class UserController {
  constructor(private readonly users: UserService) {}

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
