import { Router } from "express";
import type { AuthController } from "../controllers/auth-controller.js";
import { rateLimit } from "../middleware/rate-limit.js";

export function createAuthRouter(controller: AuthController): Router {
  const router = Router();
  const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });

  router.post("/register", authLimiter, controller.register);
  router.post("/login", authLimiter, controller.login);
  router.post("/logout", controller.logout);
  router.get("/me", controller.me);

  return router;
}
