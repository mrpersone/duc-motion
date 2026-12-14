import { Router } from "express";
import type { DashboardController } from "../controllers/dashboard-controller.js";
import type { UserController } from "../controllers/user-controller.js";
import { requireAuth } from "../middleware/require-auth.js";

export function createUserRouter(
  controller: UserController,
  dashboard: DashboardController,
): Router {
  const router = Router();

  router.get("/me/dashboard", requireAuth, dashboard.show);
  router.get("/:username", controller.show);
  router.post("/:username/subscribe", requireAuth, controller.subscribe);
  router.delete("/:username/subscribe", requireAuth, controller.unsubscribe);
  router.patch("/me", requireAuth, controller.updateMe);
  router.post("/me/password", requireAuth, controller.changePassword);

  return router;
}
