import type { SessionRecord, User } from "../domain/models.js";

export interface CreateUserData {
  email: string;
  username: string;
  passwordHash: string;
  displayName: string;
}

export interface UpdateUserData {
  displayName?: string;
  bio?: string;
  avatarUrl?: string | null;
  passwordHash?: string;
}

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  create(data: CreateUserData): Promise<User>;
  update(id: string, data: UpdateUserData): Promise<User>;
}

export interface CreateSessionData {
  tokenHash: string;
  userId: string;
  expiresAt: Date;
}

export interface SessionRepository {
  create(data: CreateSessionData): Promise<void>;
  findValidByTokenHash(tokenHash: string, now: Date): Promise<SessionRecord | null>;
  deleteByTokenHash(tokenHash: string): Promise<void>;
  deleteAllForUser(userId: string, exceptTokenHash?: string): Promise<void>;
}

export interface PasswordHasher {
  hash(plain: string): Promise<string>;
  verify(plain: string, hash: string): Promise<boolean>;
}

export interface TokenGenerator {
  generate(): string;
  hash(token: string): string;
}
