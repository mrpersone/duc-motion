import type { PrismaClient } from "@prisma/client";
import type { CreateSessionData, SessionRepository } from "../../application/ports.js";
import type { SessionRecord } from "../../domain/models.js";

export class PrismaSessionRepository implements SessionRepository {
  constructor(private readonly db: PrismaClient) {}

  async create(data: CreateSessionData): Promise<void> {
    await this.db.session.create({ data });
  }

  async findValidByTokenHash(tokenHash: string, now: Date): Promise<SessionRecord | null> {
    const row = await this.db.session.findFirst({
      where: { tokenHash, expiresAt: { gt: now } },
    });

    return row ? { userId: row.userId, expiresAt: row.expiresAt } : null;
  }

  async deleteByTokenHash(tokenHash: string): Promise<void> {
    await this.db.session.deleteMany({ where: { tokenHash } });
  }

  async deleteAllForUser(userId: string, exceptTokenHash?: string): Promise<void> {
    await this.db.session.deleteMany({
      where: {
        userId,
        ...(exceptTokenHash ? { tokenHash: { not: exceptTokenHash } } : {}),
      },
    });
  }
}
