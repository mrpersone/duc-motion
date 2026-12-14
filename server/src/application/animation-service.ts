import { ForbiddenError, NotFoundError, ValidationError } from "../domain/errors.js";
import {
  MAX_ANIMATION_BYTES,
  MAX_DURATION_SEC,
  MAX_THUMBNAIL_BYTES,
  extensionForMimeType,
  isAnimationMimeType,
  isThumbnailMimeType,
  normalizeTags,
} from "../domain/media.js";
import {
  toPublicAnimation,
  type PublicAnimation,
  type PublicUser,
} from "../domain/models.js";
import type {
  AnimationRepository,
  FileStorage,
  ListAnimationsQuery,
  SubscriptionRepository,
  UserRepository,
} from "./ports.js";

export interface UploadedFile {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  size: number;
}

export interface CreateAnimationInput {
  title: string;
  description: string;
  category: string;
  tags: string;
  durationSec: number | null;
  downloadsEnabled: boolean;
  file: UploadedFile;
  thumbnail?: UploadedFile;
}

export interface AnimationListQuery {
  category?: string;
  search?: string;
  author?: string;
  viewerId?: string;
  limit: number;
  offset: number;
}

export interface AnimationListResult {
  items: PublicAnimation[];
  total: number;
  limit: number;
  offset: number;
}

export interface DownloadableAnimation {
  absolutePath: string;
  fileName: string;
}

export interface LikeResult {
  liked: boolean;
  likesCount: number;
}

interface AnimationServiceDeps {
  animations: AnimationRepository;
  users: UserRepository;
  subscriptions: SubscriptionRepository;
  storage: FileStorage;
}

export class AnimationService {
  constructor(private readonly deps: AnimationServiceDeps) {}

  async create(author: PublicUser, input: CreateAnimationInput): Promise<PublicAnimation> {
    this.assertValidUpload(input);

    const file = await this.deps.storage.save(
      input.file.buffer,
      extensionForMimeType(input.file.mimeType),
    );

    let thumbnailPath: string | null = null;
    let thumbnailUrl: string | null = null;

    try {
      if (input.thumbnail) {
        const thumbnail = await this.deps.storage.save(
          input.thumbnail.buffer,
          extensionForMimeType(input.thumbnail.mimeType),
        );
        thumbnailPath = thumbnail.path;
        thumbnailUrl = thumbnail.url;
      }

      const created = await this.deps.animations.create({
        title: input.title,
        description: input.description,
        category: input.category,
        tags: normalizeTags(input.tags),
        filePath: file.path,
        fileName: sanitizeFileName(
          input.file.originalName,
          extensionForMimeType(input.file.mimeType),
        ),
        mimeType: input.file.mimeType,
        sizeBytes: input.file.size,
        durationSec: input.durationSec,
        thumbnailUrl,
        downloadsEnabled: input.downloadsEnabled,
        authorId: author.id,
      });

      return toPublicAnimation(created, file.url);
    } catch (error) {
      // Évite de laisser des fichiers orphelins si l'enregistrement échoue.
      await this.deps.storage.remove(file.path).catch(() => undefined);
      if (thumbnailPath) {
        await this.deps.storage.remove(thumbnailPath).catch(() => undefined);
      }
      throw error;
    }
  }

  async list(query: AnimationListQuery): Promise<AnimationListResult> {
    const limit = Math.min(Math.max(query.limit, 1), 48);
    const offset = Math.max(query.offset, 0);

    let authorId: string | undefined;
    if (query.author) {
      const author = await this.deps.users.findByUsername(query.author.trim().toLowerCase());
      if (!author) return { items: [], total: 0, limit, offset };
      authorId = author.id;
    }

    const repositoryQuery: ListAnimationsQuery = {
      category: query.category,
      search: query.search,
      authorId,
      viewerId: query.viewerId,
      limit,
      offset,
    };

    const page = await this.deps.animations.list(repositoryQuery);

    return {
      items: page.items.map((item) =>
        toPublicAnimation(item, this.fileUrl(item.filePath)),
      ),
      total: page.total,
      limit,
      offset,
    };
  }

  async listFollowing(
    subscriberId: string,
    query: { category?: string; search?: string; limit: number; offset: number },
  ): Promise<AnimationListResult> {
    const limit = Math.min(Math.max(query.limit, 1), 48);
    const offset = Math.max(query.offset, 0);

    const creatorIds = await this.deps.subscriptions.findCreatorIds(subscriberId);
    if (creatorIds.length === 0) {
      return { items: [], total: 0, limit, offset };
    }

    const page = await this.deps.animations.list({
      authorIds: creatorIds,
      category: query.category,
      search: query.search,
      viewerId: subscriberId,
      limit,
      offset,
    });

    return {
      items: page.items.map((item) => toPublicAnimation(item, this.fileUrl(item.filePath))),
      total: page.total,
      limit,
      offset,
    };
  }

  async getById(
    id: string,
    options: { countView: boolean },
    viewerId?: string,
  ): Promise<PublicAnimation> {
    const animation = await this.deps.animations.findById(id, viewerId);
    if (!animation) throw new NotFoundError("Cette animation n'existe pas ou a été supprimée.");

    if (options.countView) {
      await this.deps.animations.incrementViews(id);
      animation.views += 1;
    }

    return toPublicAnimation(animation, this.fileUrl(animation.filePath));
  }

  async like(id: string, userId: string): Promise<LikeResult> {
    await this.requireAnimation(id);
    await this.deps.animations.like(id, userId);

    return { liked: true, likesCount: await this.deps.animations.countLikes(id) };
  }

  async unlike(id: string, userId: string): Promise<LikeResult> {
    await this.requireAnimation(id);
    await this.deps.animations.unlike(id, userId);

    return { liked: false, likesCount: await this.deps.animations.countLikes(id) };
  }

  async remove(id: string, actor: PublicUser): Promise<void> {
    const animation = await this.deps.animations.findById(id);
    if (!animation) throw new NotFoundError("Cette animation n'existe pas ou a été supprimée.");

    if (animation.authorId !== actor.id && actor.role !== "admin") {
      throw new ForbiddenError("Vous ne pouvez supprimer que vos propres animations.");
    }

    await this.deps.animations.delete(id);
    await this.deps.storage.remove(animation.filePath);

    if (animation.thumbnailUrl?.startsWith("/uploads/")) {
      await this.deps.storage.remove(animation.thumbnailUrl.slice("/uploads/".length));
    }
  }

  async registerDownload(id: string, userId: string | null): Promise<DownloadableAnimation> {
    const animation = await this.deps.animations.findById(id);
    if (!animation) throw new NotFoundError("Cette animation n'existe pas ou a été supprimée.");

    if (!animation.downloadsEnabled) {
      throw new ForbiddenError("Le créateur a désactivé le téléchargement de cette animation.");
    }

    await this.deps.animations.recordDownload(id, userId);

    return {
      absolutePath: this.deps.storage.absolutePath(animation.filePath),
      fileName: animation.fileName,
    };
  }

  private async requireAnimation(id: string) {
    const animation = await this.deps.animations.findById(id);
    if (!animation) throw new NotFoundError("Cette animation n'existe pas ou a été supprimée.");
    return animation;
  }

  private fileUrl(filePath: string): string {
    return `/uploads/${filePath.split(/[\\/]/).join("/")}`;
  }

  private assertValidUpload(input: CreateAnimationInput): void {
    if (!isAnimationMimeType(input.file.mimeType)) {
      throw new ValidationError("Ce format de fichier n'est pas pris en charge.", {
        file: "Formats acceptés : MP4, WebM, GIF et WebP animés.",
      });
    }

    if (input.file.size > MAX_ANIMATION_BYTES) {
      throw new ValidationError("Le fichier est trop volumineux.", {
        file: "La taille maximale est de 50 Mo.",
      });
    }

    if (input.durationSec !== null) {
      if (!Number.isFinite(input.durationSec) || input.durationSec <= 0) {
        throw new ValidationError("La durée de l'animation est invalide.", {
          durationSec: "Impossible de déterminer la durée du fichier.",
        });
      }

      if (input.durationSec > MAX_DURATION_SEC) {
        throw new ValidationError("L'animation est trop longue.", {
          durationSec: `La durée maximale est de ${MAX_DURATION_SEC} secondes.`,
        });
      }
    }

    if (input.thumbnail) {
      if (!isThumbnailMimeType(input.thumbnail.mimeType)) {
        throw new ValidationError("Le format de la miniature n'est pas pris en charge.", {
          thumbnail: "Formats acceptés : JPEG, PNG et WebP.",
        });
      }

      if (input.thumbnail.size > MAX_THUMBNAIL_BYTES) {
        throw new ValidationError("La miniature est trop volumineuse.", {
          thumbnail: "La taille maximale de la miniature est de 5 Mo.",
        });
      }
    }
  }
}

function sanitizeFileName(originalName: string, extension: string): string {
  const base = originalName.replace(/\.[^.]+$/, "").trim();
  const safeBase = base
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return `${safeBase || "animation"}${extension}`;
}
