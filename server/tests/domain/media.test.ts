import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  MAX_ANIMATION_BYTES,
  MAX_DURATION_SEC,
  MAX_TAGS,
  extensionForMimeType,
  isAnimationMimeType,
  isThumbnailMimeType,
  normalizeTags,
} from "../../src/domain/media.js";

describe("media", () => {
  it("associe les types MIME à une extension", () => {
    assert.equal(extensionForMimeType("video/mp4"), ".mp4");
    assert.equal(extensionForMimeType("video/webm"), ".webm");
    assert.equal(extensionForMimeType("image/gif"), ".gif");
    assert.equal(extensionForMimeType("image/webp"), ".webp");
    assert.equal(extensionForMimeType("image/jpeg"), ".jpg");
    assert.equal(extensionForMimeType("application/pdf"), "");
  });

  it("reconnaît les formats d'animation et de miniature", () => {
    assert.equal(isAnimationMimeType("video/mp4"), true);
    assert.equal(isAnimationMimeType("image/gif"), true);
    assert.equal(isAnimationMimeType("text/plain"), false);
    assert.equal(isThumbnailMimeType("image/png"), true);
    assert.equal(isThumbnailMimeType("video/mp4"), false);
  });

  it("normalise les tags : espaces, #, doublons et limites", () => {
    assert.deepEqual(normalizeTags(" Neon, #neon, boucle ,, "), ["Neon", "boucle"]);

    const many = Array.from({ length: MAX_TAGS + 4 }, (_, index) => `tag${index}`).join(",");
    assert.equal(normalizeTags(many).length, MAX_TAGS);

    assert.deepEqual(normalizeTags("a".repeat(40)), ["a".repeat(24)]);
  });

  it("expose les limites du cahier des charges", () => {
    assert.equal(MAX_ANIMATION_BYTES, 50 * 1024 * 1024);
    assert.equal(MAX_DURATION_SEC, 60);
  });
});
