import type { PrismaClient } from "@prisma/client";
import type { SubscriptionRepository } from "../../application/ports.js";

export class PrismaSubscriptionRepository implements SubscriptionRepository {
  constructor(private readonly db: PrismaClient) {}

  async exists(subscriberId: string, creatorId: string): Promise<boolean> {
    const row = await this.db.subscription.findUnique({
      where: { subscriberId_creatorId: { subscriberId, creatorId } },
      select: { subscriberId: true },
    });

    return row !== null;
  }

  async create(subscriberId: string, creatorId: string): Promise<void> {
    await this.db.subscription.upsert({
      where: { subscriberId_creatorId: { subscriberId, creatorId } },
      create: { subscriberId, creatorId },
      update: {},
    });
  }

  async delete(subscriberId: string, creatorId: string): Promise<void> {
    await this.db.subscription.deleteMany({ where: { subscriberId, creatorId } });
  }

  async countFollowers(creatorId: string): Promise<number> {
    return this.db.subscription.count({ where: { creatorId } });
  }

  async findCreatorIds(subscriberId: string): Promise<string[]> {
    const rows = await this.db.subscription.findMany({
      where: { subscriberId },
      select: { creatorId: true },
    });

    return rows.map((row) => row.creatorId);
  }
}
