import { AuthService } from "./application/auth-service.js";
import { UserService } from "./application/user-service.js";
import { env } from "./config/env.js";
import { prisma } from "./infrastructure/prisma/client.js";
import { PrismaSessionRepository } from "./infrastructure/prisma/session-repository.js";
import { PrismaUserRepository } from "./infrastructure/prisma/user-repository.js";
import { BcryptPasswordHasher } from "./infrastructure/security/bcrypt-password-hasher.js";
import { CryptoTokenGenerator } from "./infrastructure/security/crypto-token-generator.js";
import { AuthController } from "./http/controllers/auth-controller.js";
import { UserController } from "./http/controllers/user-controller.js";

export interface Container {
  authService: AuthService;
  userService: UserService;
  authController: AuthController;
  userController: UserController;
}

export function buildContainer(): Container {
  const users = new PrismaUserRepository(prisma);
  const sessions = new PrismaSessionRepository(prisma);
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
    sessions,
    passwordHasher,
    tokens,
  });

  return {
    authService,
    userService,
    authController: new AuthController(authService),
    userController: new UserController(userService),
  };
}
