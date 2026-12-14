import type { NextFunction, Request, Response } from "express";
import type { AnimationService, UploadedFile } from "../../application/animation-service.js";
import { ValidationError } from "../../domain/errors.js";
import { routeParam } from "../params.js";
import { parseBody } from "../validation/parse-body.js";
import { createAnimationSchema, listAnimationsSchema } from "../validation/animation-schemas.js";

type UploadedFiles = Record<string, Express.Multer.File[] | undefined>;

function toUploadedFile(file: Express.Multer.File): UploadedFile {
  return {
    buffer: file.buffer,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
  };
}

export class AnimationController {
  constructor(private readonly animations: AnimationService) {}

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = parseBody(listAnimationsSchema, req.query);
      const result = await this.animations.list({
        category: query.category && query.category !== "Tout" ? query.category : undefined,
        search: query.q || undefined,
        author: query.author,
        viewerId: req.user?.id,
        limit: query.limit,
        offset: query.offset,
      });

      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  following = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = parseBody(listAnimationsSchema, req.query);
      const result = await this.animations.listFollowing(req.user!.id, {
        category: query.category && query.category !== "Tout" ? query.category : undefined,
        search: query.q || undefined,
        limit: query.limit,
        offset: query.offset,
      });

      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  show = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const animation = await this.animations.getById(
        routeParam(req, "id"),
        { countView: req.query.view !== "0" },
        req.user?.id,
      );
      res.json({ animation });
    } catch (error) {
      next(error);
    }
  };

  like = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.animations.like(routeParam(req, "id"), req.user!.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  unlike = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.animations.unlike(routeParam(req, "id"), req.user!.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = parseBody(createAnimationSchema, req.body);
      const files = (req.files ?? {}) as UploadedFiles;
      const file = files.file?.[0];

      if (!file) {
        throw new ValidationError("Aucun fichier reçu.", {
          file: "Choisissez une animation à publier.",
        });
      }

      const thumbnail = files.thumbnail?.[0];

      const animation = await this.animations.create(req.user!, {
        ...input,
        file: toUploadedFile(file),
        thumbnail: thumbnail ? toUploadedFile(thumbnail) : undefined,
      });

      res.status(201).json({ animation });
    } catch (error) {
      next(error);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.animations.remove(routeParam(req, "id"), req.user!);
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  };

  download = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { absolutePath, fileName } = await this.animations.registerDownload(
        routeParam(req, "id"),
        req.user?.id ?? null,
      );

      res.download(absolutePath, fileName, (error) => {
        if (error && !res.headersSent) next(error);
      });
    } catch (error) {
      next(error);
    }
  };
}
