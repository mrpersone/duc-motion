import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "duc-motion-api",
      time: new Date().toISOString(),
    });
  });

  return app;
}
