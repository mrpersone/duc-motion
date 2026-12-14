import { ForbiddenError, NotFoundError } from "../domain/errors.js";
import { toPublicUser, type PublicProfile, type PublicUser } from "../domain/models.js";
import type {
  PasswordHasher,
  SessionRepository,
  TokenGenerator,
  UserProfileReader,
  UserRepository,
} from "./ports.js";

export interface UpdateProfileInput {
  displayName: string;
  bio: string;
}

interface UserServiceDeps {
  users: UserRepository;
  profiles: UserProfileReader;
  sessions: SessionRepository;
  passwordHasher: PasswordHasher;
  tokens: TokenGenerator;
}

export class UserService {
  constructor(private readonly deps: UserServiceDeps) {}

  async getPublicProfile(username: string): Promise<PublicProfile> {
    const profile = await this.deps.profiles.findPublicProfile(username.trim().toLowerCase());
    if (!profile) throw new NotFoundError("Ce créateur n'existe pas.");
    return profile;
  }

  async updateProfile(userId: string, input: UpdateProfileInput): Promise<PublicUser> {
    await this.requireUser(userId);

    const updated = await this.deps.users.update(userId, {
      displayName: input.displayName.trim(),
      bio: input.bio.trim(),
    });

    return toPublicUser(updated);
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    currentSessionToken?: string,
  ): Promise<void> {
    const user = await this.requireUser(userId);

    const passwordOk = await this.deps.passwordHasher.verify(currentPassword, user.passwordHash);
    if (!passwordOk) {
      throw new ForbiddenError("Le mot de passe actuel est incorrect.");
    }

    const passwordHash = await this.deps.passwordHasher.hash(newPassword);
    await this.deps.users.update(userId, { passwordHash });

    const currentTokenHash = currentSessionToken
      ? this.deps.tokens.hash(currentSessionToken)
      : undefined;
    await this.deps.sessions.deleteAllForUser(userId, currentTokenHash);
  }

  private async requireUser(userId: string) {
    const user = await this.deps.users.findById(userId);
    if (!user) throw new NotFoundError("Utilisateur introuvable.");
    return user;
  }
}
