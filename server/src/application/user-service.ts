import { ForbiddenError, NotFoundError } from "../domain/errors.js";
import {
  toPublicUser,
  type PublicProfileView,
  type PublicUser,
} from "../domain/models.js";
import type {
  PasswordHasher,
  SessionRepository,
  SubscriptionRepository,
  TokenGenerator,
  UserProfileReader,
  UserRepository,
} from "./ports.js";

export interface UpdateProfileInput {
  displayName: string;
  bio: string;
}

export interface SubscriptionResult {
  following: boolean;
  followersCount: number;
}

interface UserServiceDeps {
  users: UserRepository;
  profiles: UserProfileReader;
  sessions: SessionRepository;
  subscriptions: SubscriptionRepository;
  passwordHasher: PasswordHasher;
  tokens: TokenGenerator;
}

export class UserService {
  constructor(private readonly deps: UserServiceDeps) {}

  async getPublicProfile(username: string, viewerId?: string): Promise<PublicProfileView> {
    const profile = await this.deps.profiles.findPublicProfile(username.trim().toLowerCase());
    if (!profile) throw new NotFoundError("Ce créateur n'existe pas.");

    const isFollowing =
      viewerId && viewerId !== profile.id
        ? await this.deps.subscriptions.exists(viewerId, profile.id)
        : false;

    return { ...profile, isFollowing };
  }

  async subscribe(actor: PublicUser, username: string): Promise<SubscriptionResult> {
    const creator = await this.requireCreator(username);
    this.assertNotSelf(actor, creator.id, "Vous ne pouvez pas vous abonner à vous-même.");

    await this.deps.subscriptions.create(actor.id, creator.id);
    return {
      following: true,
      followersCount: await this.deps.subscriptions.countFollowers(creator.id),
    };
  }

  async unsubscribe(actor: PublicUser, username: string): Promise<SubscriptionResult> {
    const creator = await this.requireCreator(username);
    this.assertNotSelf(actor, creator.id, "Vous ne pouvez pas vous désabonner de vous-même.");

    await this.deps.subscriptions.delete(actor.id, creator.id);
    return {
      following: false,
      followersCount: await this.deps.subscriptions.countFollowers(creator.id),
    };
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

  private async requireCreator(username: string) {
    const creator = await this.deps.users.findByUsername(username.trim().toLowerCase());
    if (!creator) throw new NotFoundError("Ce créateur n'existe pas.");
    return creator;
  }

  private assertNotSelf(actor: PublicUser, creatorId: string, message: string): void {
    if (actor.id === creatorId) throw new ForbiddenError(message);
  }
}
