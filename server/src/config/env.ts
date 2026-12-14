import path from "node:path";

function numberFromEnv(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: numberFromEnv(process.env.PORT, 4000),
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  databaseUrl: process.env.DATABASE_URL ?? "file:./dev.db",
  uploadsDir: process.env.UPLOADS_DIR ?? path.resolve(process.cwd(), "..", "uploads"),
  session: {
    cookieName: "dm_session",
    durationMs: 7 * 24 * 60 * 60 * 1000,
  },
} as const;

export const isProduction = env.nodeEnv === "production";
