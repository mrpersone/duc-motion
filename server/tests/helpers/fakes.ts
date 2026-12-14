import type {
  AnimationRepository,
  CreateAnimationData,
  CreateUserData,
  FileStorage,
  PasswordHasher,
  SessionRepository,
  SubscriptionRepository,
  TokenGenerator,
  UpdateUserData,
  UserProfileReader,
  UserRepository,
} from "../../src/application/ports.js";
import {
  toPublicUser,
  type AnimationWithStats,
  type PublicProfile,
  type User,
} from "../../src/domain/models.js";

/**
 * Espion minimal : enregistre les arguments de chaque appel et délègue à
 * l'implémentation. Suffisant pour les tests sans dépendance externe.
 */
export function spy<Args extends unknown[], Result>(
  implementation: (...args: Args) => Result,
) {
  const calls: Args[] = [];

  const fn = (...args: Args): Result => {
    calls.push(args);
    return implementation(...args);
  };

  fn.calls = calls;
  return fn;
}

export function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: "creator-1",
    email: "creator@duc-motion.local",
    username: "creator",
    passwordHash: "hashed:password123",
    displayName: "Créateur Test",
    bio: "",
    avatarUrl: null,
    role: "user",
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    ...overrides,
  };
}

export function makeAnimation(overrides: Partial<AnimationWithStats> = {}): AnimationWithStats {
  const author = overrides.author ?? toPublicUser(makeUser());

  return {
    id: "animation-1",
    title: "Boucle néon",
    description: "",
    category: "Animation",
    tags: [],
    filePath: "2026/01/file.gif",
    fileName: "boucle.gif",
    mimeType: "image/gif",
    sizeBytes: 1024,
    durationSec: 4,
    thumbnailUrl: null,
    views: 0,
    downloadsEnabled: true,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    authorId: author.id,
    author,
    likesCount: 0,
    downloadsCount: 0,
    likedByMe: false,
    ...overrides,
  };
}

export function createUserRepository(users: User[] = []) {
  const rows = new Map(users.map((user) => [user.id, user]));

  return {
    rows,
    findById: spy(async (id: string) => rows.get(id) ?? null),
    findByEmail: spy(
      async (email: string) => [...rows.values()].find((user) => user.email === email) ?? null,
    ),
    findByUsername: spy(
      async (username: string) =>
        [...rows.values()].find((user) => user.username === username) ?? null,
    ),
    create: spy(async (data: CreateUserData) => {
      const now = new Date();
      const user: User = {
        id: `user-${rows.size + 1}`,
        email: data.email,
        username: data.username,
        passwordHash: data.passwordHash,
        displayName: data.displayName,
        bio: "",
        avatarUrl: null,
        role: "user",
        createdAt: now,
        updatedAt: now,
      };
      rows.set(user.id, user);
      return user;
    }),
    update: spy(async (id: string, data: UpdateUserData) => {
      const existing = rows.get(id);
      if (!existing) throw new Error("Utilisateur introuvable");
      const updated = { ...existing, ...data, updatedAt: new Date() };
      rows.set(id, updated);
      return updated;
    }),
  } satisfies UserRepository & { rows: Map<string, User> };
}

export function createAnimationRepository(initial: AnimationWithStats[] = []) {
  const rows = new Map(initial.map((animation) => [animation.id, animation]));
  const likes = new Set<string>();
  const likeKey = (animationId: string, userId: string) => `${userId}:${animationId}`;

  return {
    rows,
    likes,
    create: spy(async (data: CreateAnimationData) => {
      const now = new Date();
      const animation = makeAnimation({
        ...data,
        id: `animation-${rows.size + 1}`,
        createdAt: now,
        updatedAt: now,
      });
      rows.set(animation.id, animation);
      return animation;
    }),
    findById: spy(async (id: string) => {
      const row = rows.get(id);
      // Comme Prisma, on renvoie une copie : les mutations côté service
      // n'affectent pas la ligne stockée.
      return row ? { ...row } : null;
    }),
    list: spy(async () => ({ items: [...rows.values()], total: rows.size })),
    incrementViews: spy(async (id: string) => {
      const animation = rows.get(id);
      if (!animation) throw new Error("Animation introuvable");
      animation.views += 1;
      return animation.views;
    }),
    recordDownload: spy(async (animationId: string) => {
      const animation = rows.get(animationId);
      if (animation) animation.downloadsCount += 1;
    }),
    like: spy(async (animationId: string, userId: string) => {
      likes.add(likeKey(animationId, userId));
    }),
    unlike: spy(async (animationId: string, userId: string) => {
      likes.delete(likeKey(animationId, userId));
    }),
    countLikes: spy(async (animationId: string) => {
      return [...likes].filter((key) => key.endsWith(`:${animationId}`)).length;
    }),
    delete: spy(async (id: string) => {
      rows.delete(id);
    }),
  } satisfies AnimationRepository & { rows: Map<string, AnimationWithStats>; likes: Set<string> };
}

export function createSubscriptionRepository() {
  const pairs = new Set<string>();
  const key = (subscriberId: string, creatorId: string) => `${subscriberId}>${creatorId}`;

  return {
    pairs,
    exists: spy(async (subscriberId: string, creatorId: string) =>
      pairs.has(key(subscriberId, creatorId)),
    ),
    create: spy(async (subscriberId: string, creatorId: string) => {
      pairs.add(key(subscriberId, creatorId));
    }),
    delete: spy(async (subscriberId: string, creatorId: string) => {
      pairs.delete(key(subscriberId, creatorId));
    }),
    countFollowers: spy(async (creatorId: string) => {
      return [...pairs].filter((pair) => pair.endsWith(`>${creatorId}`)).length;
    }),
    findCreatorIds: spy(async (subscriberId: string) => {
      return [...pairs]
        .filter((pair) => pair.startsWith(`${subscriberId}>`))
        .map((pair) => pair.split(">")[1]!);
    }),
  } satisfies SubscriptionRepository & { pairs: Set<string> };
}

export function createFileStorage() {
  return {
    save: spy(async (_buffer: Buffer, extension: string) => ({
      path: `2026/01/file${extension}`,
      url: `/uploads/2026/01/file${extension}`,
    })),
    remove: spy(async () => undefined),
    absolutePath: spy((filePath: string) => `/srv/uploads/${filePath}`),
  } satisfies FileStorage;
}

export function createSessionRepository() {
  return {
    create: spy(async () => undefined),
    findValidByTokenHash: spy(async () => null),
    deleteByTokenHash: spy(async () => undefined),
    deleteAllForUser: spy(async () => undefined),
  } satisfies SessionRepository;
}

export function createPasswordHasher() {
  return {
    hash: spy(async (plain: string) => `hashed:${plain}`),
    verify: spy(async (plain: string, hash: string) => hash === `hashed:${plain}`),
  } satisfies PasswordHasher;
}

export function createTokenGenerator() {
  return {
    generate: spy(() => "session-token"),
    hash: spy((token: string) => `hash:${token}`),
  } satisfies TokenGenerator;
}

export function createProfileReader(users: User[]) {
  return {
    findPublicProfile: spy(async (username: string): Promise<PublicProfile | null> => {
      const user = users.find((candidate) => candidate.username === username);
      if (!user) return null;

      return {
        ...toPublicUser(user),
        animationsCount: 0,
        followersCount: 0,
        followingCount: 0,
      };
    }),
  } satisfies UserProfileReader;
}
