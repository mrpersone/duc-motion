import type { PrismaClient } from "@prisma/client";
import type { DashboardReader } from "../../application/ports.js";
import type { CreatorDashboard } from "../../domain/models.js";

export class PrismaDashboardReader implements DashboardReader {
  constructor(private readonly db: PrismaClient) {}

  async getForCreator(creatorId: string): Promise<CreatorDashboard> {
    const [rows, views, followers] = await Promise.all([
      this.db.animation.findMany({
        where: { authorId: creatorId },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          thumbnailUrl: true,
          views: true,
          downloadsEnabled: true,
          createdAt: true,
          _count: { select: { likes: true, downloads: true } },
        },
      }),
      this.db.animation.aggregate({
        where: { authorId: creatorId },
        _sum: { views: true },
      }),
      this.db.subscription.count({ where: { creatorId } }),
    ]);

    const animations = rows.map((row) => ({
      id: row.id,
      title: row.title,
      thumbnailUrl: row.thumbnailUrl,
      views: row.views,
      likesCount: row._count.likes,
      downloadsCount: row._count.downloads,
      downloadsEnabled: row.downloadsEnabled,
      createdAt: row.createdAt.toISOString(),
    }));

    return {
      totals: {
        animations: animations.length,
        views: views._sum.views ?? 0,
        likes: animations.reduce((sum, item) => sum + item.likesCount, 0),
        downloads: animations.reduce((sum, item) => sum + item.downloadsCount, 0),
        followers,
      },
      animations,
    };
  }
}
