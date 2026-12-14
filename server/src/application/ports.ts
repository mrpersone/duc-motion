import type {
  Animation,
  AnimationWithStats,
  PublicProfile,
  SessionRecord,
  User,
} from "../domain/models.js";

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

export interface StoredFile {
  path: string;
  url: string;
}

export interface FileStorage {
  save(buffer: Buffer, extension: string): Promise<StoredFile>;
  remove(filePath: string): Promise<void>;
  absolutePath(filePath: string): string;
}

export interface CreateAnimationData {
  title: string;
  description: string;
  category: string;
  tags: string[];
  filePath: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  durationSec: number | null;
  thumbnailUrl: string | null;
  downloadsEnabled: boolean;
  authorId: string;
}

export interface ListAnimationsQuery {
  category?: string;
  search?: string;
  authorId?: string;
  limit: number;
  offset: number;
}

export interface AnimationPage {
  items: AnimationWithStats[];
  total: number;
}

export interface AnimationRepository {
  create(data: CreateAnimationData): Promise<AnimationWithStats>;
  findById(id: string): Promise<AnimationWithStats | null>;
  list(query: ListAnimationsQuery): Promise<AnimationPage>;
  incrementViews(id: string): Promise<number>;
  recordDownload(animationId: string, userId: string | null): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface UserProfileReader {
  findPublicProfile(username: string): Promise<PublicProfile | null>;
}
