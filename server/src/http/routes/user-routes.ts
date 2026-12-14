import { Router } from "express";
import type { UserController } from "../controllers/user-controller.js";
import { requireAuth } from "../middleware/require-auth.js";

export function createUserRouter(controller: UserController): Router {
  const router = Router();

  router.get("/:username", controller.show);
  router.patch("/me", requireAuth, controller.updateMe);
  router.post("/me/password", requireAuth, controller.changePassword);

  return router;
}
