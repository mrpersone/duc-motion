import { AnimationService } from "./application/animation-service.js";
import { AuthService } from "./application/auth-service.js";
import { DashboardService } from "./application/dashboard-service.js";
import { UserService } from "./application/user-service.js";
import { env } from "./config/env.js";
import { prisma } from "./infrastructure/prisma/client.js";
import { PrismaAnimationRepository } from "./infrastructure/prisma/animation-repository.js";
import { PrismaDashboardReader } from "./infrastructure/prisma/dashboard-repository.js";
import { PrismaSessionRepository } from "./infrastructure/prisma/session-repository.js";
import { PrismaSubscriptionRepository } from "./infrastructure/prisma/subscription-repository.js";
import { PrismaUserRepository } from "./infrastructure/prisma/user-repository.js";
import { BcryptPasswordHasher } from "./infrastructure/security/bcrypt-password-hasher.js";
import { CryptoTokenGenerator } from "./infrastructure/security/crypto-token-generator.js";
import { LocalFileStorage } from "./infrastructure/storage/local-file-storage.js";
import { AnimationController } from "./http/controllers/animation-controller.js";
import { AuthController } from "./http/controllers/auth-controller.js";
import { DashboardController } from "./http/controllers/dashboard-controller.js";
import { UserController } from "./http/controllers/user-controller.js";

export interface Container {
  authService: AuthService;
  userService: UserService;
  animationService: AnimationService;
  dashboardService: DashboardService;
  authController: AuthController;
  userController: UserController;
  animationController: AnimationController;
  dashboardController: DashboardController;
}

export function buildContainer(): Container {
  const users = new PrismaUserRepository(prisma);
  const sessions = new PrismaSessionRepository(prisma);
  const animations = new PrismaAnimationRepository(prisma);
  const subscriptions = new PrismaSubscriptionRepository(prisma);
  const dashboards = new PrismaDashboardReader(prisma);
  const storage = new LocalFileStorage(env.uploadsDir);
  const passwordHasher = new BcryptPasswordHasher(12);
  const tokens = new CryptoTokenGenerator();

  const authService = new AuthService({
    users,
    sessions,
    passwordHasher,
    tokens,
    sessionDurationMs: env.session.durationMs,
  });

  const userService = new UserService({
    users,
    profiles: users,
    sessions,
    subscriptions,
    passwordHasher,
    tokens,
  });

  const animationService = new AnimationService({
    animations,
    users,
    subscriptions,
    storage,
  });

  const dashboardService = new DashboardService(dashboards);

  return {
    authService,
    userService,
    animationService,
    dashboardService,
    authController: new AuthController(authService),
    userController: new UserController(userService),
    animationController: new AnimationController(animationService),
    dashboardController: new DashboardController(dashboardService),
  };
}
