import { Router } from "express";
import type { AnimationController } from "../controllers/animation-controller.js";
import { requireAuth } from "../middleware/require-auth.js";
import { uploadAnimationFiles } from "../middleware/upload.js";
import { rateLimit } from "../middleware/rate-limit.js";

export function createAnimationRouter(controller: AnimationController): Router {
  const router = Router();
  const publishLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 30,
    message: "Limite de publications atteinte. Réessayez dans une heure.",
  });

  router.get("/", controller.list);
  router.get("/following", requireAuth, controller.following);
  router.get("/:id", controller.show);
  router.get("/:id/download", controller.download);
  router.post("/", requireAuth, publishLimiter, uploadAnimationFiles, controller.create);
  router.post("/:id/like", requireAuth, controller.like);
  router.delete("/:id/like", requireAuth, controller.unlike);
  router.delete("/:id", requireAuth, controller.remove);

  return router;
}
