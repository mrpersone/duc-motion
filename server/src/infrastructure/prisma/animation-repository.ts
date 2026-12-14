import { Prisma, type PrismaClient } from "@prisma/client";
import type {
  AnimationPage,
  AnimationRepository,
  CreateAnimationData,
  ListAnimationsQuery,
} from "../../application/ports.js";
import { toPublicUser, type AnimationWithStats } from "../../domain/models.js";

const animationInclude = {
  author: true,
  _count: { select: { likes: true, downloads: true } },
} satisfies Prisma.AnimationInclude;

type AnimationRow = Prisma.AnimationGetPayload<{ include: typeof animationInclude }>;

function toDomain(row: AnimationRow): AnimationWithStats {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    tags: row.tags ? row.tags.split(",").filter(Boolean) : [],
    filePath: row.filePath,
    fileName: row.fileName,
    mimeType: row.mimeType,
    sizeBytes: row.sizeBytes,
    durationSec: row.durationSec,
    thumbnailUrl: row.thumbnailUrl,
    views: row.views,
    downloadsEnabled: row.downloadsEnabled,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    authorId: row.authorId,
    author: toPublicUser(row.author),
    likesCount: row._count.likes,
    downloadsCount: row._count.downloads,
  };
}

export class PrismaAnimationRepository implements AnimationRepository {
  constructor(private readonly db: PrismaClient) {}

  async create(data: CreateAnimationData): Promise<AnimationWithStats> {
    const row = await this.db.animation.create({
      data: {
        ...data,
        tags: data.tags.join(","),
      },
      include: animationInclude,
    });

    return toDomain(row);
  }

  async findById(id: string): Promise<AnimationWithStats | null> {
    const row = await this.db.animation.findUnique({
      where: { id },
      include: animationInclude,
    });

    return row ? toDomain(row) : null;
  }

  async list(query: ListAnimationsQuery): Promise<AnimationPage> {
    const where: Prisma.AnimationWhereInput = {
      ...(query.category ? { category: query.category } : {}),
      ...(query.authorId ? { authorId: query.authorId } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search } },
              { description: { contains: query.search } },
              { tags: { contains: query.search } },
              { author: { username: { contains: query.search } } },
              { author: { displayName: { contains: query.search } } },
            ],
          }
        : {}),
    };

    const [rows, total] = await this.db.$transaction([
      this.db.animation.findMany({
        where,
        include: animationInclude,
        orderBy: { createdAt: "desc" },
        take: query.limit,
        skip: query.offset,
      }),
      this.db.animation.count({ where }),
    ]);

    return { items: rows.map(toDomain), total };
  }

  async incrementViews(id: string): Promise<number> {
    const row = await this.db.animation.update({
      where: { id },
      data: { views: { increment: 1 } },
      select: { views: true },
    });

    return row.views;
  }

  async recordDownload(animationId: string, userId: string | null): Promise<void> {
    await this.db.download.create({
      data: { animationId, userId },
    });
  }

  async delete(id: string): Promise<void> {
    await this.db.animation.delete({ where: { id } });
  }
}
