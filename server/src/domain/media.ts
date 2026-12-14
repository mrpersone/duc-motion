export const MAX_ANIMATION_BYTES = 50 * 1024 * 1024;
export const MAX_DURATION_SEC = 60;
export const MAX_THUMBNAIL_BYTES = 5 * 1024 * 1024;
export const MAX_TAGS = 8;
export const MAX_TAG_LENGTH = 24;

export const CATEGORIES = [
  "Animation",
  "3D",
  "Motion design",
  "Court-métrage",
  "Autre",
] as const;

export const ANIMATION_MIME_TYPES = [
  "video/mp4",
  "video/webm",
  "image/gif",
  "image/webp",
] as const;

export const THUMBNAIL_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

const EXTENSIONS: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "image/gif": ".gif",
  "image/webp": ".webp",
  "image/jpeg": ".jpg",
  "image/png": ".png",
};

export function extensionForMimeType(mimeType: string): string {
  return EXTENSIONS[mimeType] ?? "";
}

export function isAnimationMimeType(mimeType: string): boolean {
  return (ANIMATION_MIME_TYPES as readonly string[]).includes(mimeType);
}

export function isThumbnailMimeType(mimeType: string): boolean {
  return (THUMBNAIL_MIME_TYPES as readonly string[]).includes(mimeType);
}

export function isVideoMimeType(mimeType: string): boolean {
  return mimeType === "video/mp4" || mimeType === "video/webm";
}

export function normalizeTags(raw: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const part of raw.split(",")) {
    const tag = part.trim().replace(/^#+/, "").slice(0, MAX_TAG_LENGTH);
    const key = tag.toLowerCase();
    if (!tag || seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
    if (tags.length === MAX_TAGS) break;
  }

  return tags;
}
