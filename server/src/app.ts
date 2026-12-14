import express, { type Express } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { buildContainer, type Container } from "./composition-root.js";
import { env } from "./config/env.js";
import { attachUser } from "./http/middleware/attach-user.js";
import { errorHandler } from "./http/middleware/error-handler.js";
import { originGuard } from "./http/middleware/origin-guard.js";
import { createAnimationRouter } from "./http/routes/animation-routes.js";
import { createAuthRouter } from "./http/routes/auth-routes.js";
import { createUserRouter } from "./http/routes/user-routes.js";

export function createApp(container: Container = buildContainer()): Express {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "same-origin");
    next();
  });

  app.use(
    cors({
      origin: env.clientOrigin,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use(originGuard(env.clientOrigin));
  app.use(attachUser(container.authService));

  app.use(
    "/uploads",
    express.static(env.uploadsDir, {
      index: false,
      dotfiles: "deny",
      maxAge: "1y",
      immutable: true,
    }),
  );

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "duc-motion-api",
      time: new Date().toISOString(),
    });
  });

  app.use("/api/auth", createAuthRouter(container.authController));
  app.use("/api/users", createUserRouter(container.userController, container.dashboardController));
  app.use("/api/animations", createAnimationRouter(container.animationController));

  app.use((_req, res) => {
    res.status(404).json({
      error: { message: "Route introuvable.", code: "not_found" },
    });
  });

  app.use(errorHandler);

  return app;
}
