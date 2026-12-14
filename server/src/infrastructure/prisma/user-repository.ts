import { Prisma, type PrismaClient, type User as PrismaUser } from "@prisma/client";
import type {
  CreateUserData,
  UpdateUserData,
  UserProfileReader,
  UserRepository,
} from "../../application/ports.js";
import { ConflictError } from "../../domain/errors.js";
import { toPublicUser, type PublicProfile, type User } from "../../domain/models.js";

function toDomain(row: PrismaUser): User {
  return {
    id: row.id,
    email: row.email,
    username: row.username,
    passwordHash: row.passwordHash,
    displayName: row.displayName,
    bio: row.bio,
    avatarUrl: row.avatarUrl,
    role: row.role,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class PrismaUserRepository implements UserRepository, UserProfileReader {
  constructor(private readonly db: PrismaClient) {}

  async findById(id: string): Promise<User | null> {
    const row = await this.db.user.findUnique({ where: { id } });
    return row ? toDomain(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.db.user.findUnique({ where: { email } });
    return row ? toDomain(row) : null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const row = await this.db.user.findUnique({ where: { username } });
    return row ? toDomain(row) : null;
  }

  async create(data: CreateUserData): Promise<User> {
    try {
      const row = await this.db.user.create({ data });
      return toDomain(row);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictError("Cet email ou ce pseudo est déjà utilisé.");
      }
      throw error;
    }
  }

  async update(id: string, data: UpdateUserData): Promise<User> {
    const row = await this.db.user.update({ where: { id }, data });
    return toDomain(row);
  }

  async findPublicProfile(username: string): Promise<PublicProfile | null> {
    const row = await this.db.user.findUnique({
      where: { username },
      include: {
        _count: {
          select: { animations: true, followers: true, following: true },
        },
      },
    });

    if (!row) return null;

    return {
      ...toPublicUser(row),
      animationsCount: row._count.animations,
      followersCount: row._count.followers,
      followingCount: row._count.following,
    };
  }
}
