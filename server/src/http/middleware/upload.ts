import type { NextFunction, Request, RequestHandler, Response } from "express";
import multer from "multer";
import { MAX_ANIMATION_BYTES, isAnimationMimeType, isThumbnailMimeType } from "../../domain/media.js";
import { ValidationError } from "../../domain/errors.js";

const storage = multer.memoryStorage();

const handler = multer({
  storage,
  limits: {
    fileSize: MAX_ANIMATION_BYTES,
    files: 2,
    fields: 20,
    fieldSize: 4096,
  },
  fileFilter: (_req, file, callback) => {
    if (file.fieldname === "thumbnail") {
      if (!isThumbnailMimeType(file.mimetype)) {
        callback(new ValidationError("Format de miniature non pris en charge.", {
          thumbnail: "Formats acceptés : JPEG, PNG et WebP.",
        }));
        return;
      }
      callback(null, true);
      return;
    }

    if (!isAnimationMimeType(file.mimetype)) {
      callback(new ValidationError("Format de fichier non pris en charge.", {
        file: "Formats acceptés : MP4, WebM, GIF et WebP animés.",
      }));
      return;
    }

    callback(null, true);
  },
}).fields([
  { name: "file", maxCount: 1 },
  { name: "thumbnail", maxCount: 1 },
]);

export const uploadAnimationFiles: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  handler(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        next(
          new ValidationError("Le fichier est trop volumineux.", {
            file: "La taille maximale est de 50 Mo.",
          }),
        );
        return;
      }

      if (error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE") {
        next(
          new ValidationError("Trop de fichiers envoyés.", {
            file: "Envoyez une animation et, éventuellement, une miniature.",
          }),
        );
        return;
      }
    }

    next(error);
  });
};
