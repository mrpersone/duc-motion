import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { CreateAnimationInput } from "../../src/application/animation-service.js";
import { AnimationService } from "../../src/application/animation-service.js";
import { ForbiddenError, NotFoundError, ValidationError } from "../../src/domain/errors.js";
import { MAX_ANIMATION_BYTES } from "../../src/domain/media.js";
import { toPublicUser } from "../../src/domain/models.js";
import {
  createAnimationRepository,
  createFileStorage,
  createSubscriptionRepository,
  createUserRepository,
  makeAnimation,
  makeUser,
  spy,
} from "../helpers/fakes.js";

const creator = makeUser();
const author = toPublicUser(creator);
const other = makeUser({ id: "user-2", username: "autre", email: "autre@duc-motion.local" });

function validInput(overrides: Partial<CreateAnimationInput> = {}): CreateAnimationInput {
  return {
    title: "Boucle néon",
    description: "Une boucle lumineuse.",
    category: "Animation",
    tags: " neon, #Neon, boucle ",
    durationSec: 12.4,
    downloadsEnabled: true,
    file: {
      buffer: Buffer.from("gif-bytes"),
      originalName: "Ma Boucle é.gif",
      mimeType: "image/gif",
      size: 9,
    },
    ...overrides,
  };
}

function setup() {
  const users = createUserRepository([creator, other]);
  const animations = createAnimationRepository();
  const subscriptions = createSubscriptionRepository();
  const storage = createFileStorage();
  const service = new AnimationService({ animations, users, subscriptions, storage });

  return { users, animations, subscriptions, storage, service };
}

async function assertValidationError(promise: Promise<unknown>, field: string, pattern: RegExp) {
  await assert.rejects(promise, (error: unknown) => {
    assert.ok(error instanceof ValidationError);
    assert.equal(error.status, 400);
    assert.match(error.fields?.[field] ?? "", pattern);
    return true;
  });
}

describe("AnimationService", () => {
  describe("create", () => {
    it("enregistre le fichier, normalise les tags et renvoie l'animation publique", async () => {
      const { service, animations, storage } = setup();

      const created = await service.create(author, validInput());

      assert.equal(storage.save.calls.length, 1);
      assert.equal(animations.create.calls.length, 1);

      const [data] = animations.create.calls[0]!;
      assert.equal(data.title, "Boucle néon");
      assert.deepEqual(data.tags, ["neon", "boucle"]);
      assert.equal(data.fileName, "Ma-Boucle-e.gif");
      assert.equal(data.mimeType, "image/gif");
      assert.equal(data.authorId, creator.id);
      assert.match(created.fileUrl, /^\/uploads\//);
      assert.equal(created.downloadsEnabled, true);
      assert.equal(created.likesCount, 0);
    });

    it("enregistre une miniature quand elle est fournie", async () => {
      const { service, animations, storage } = setup();

      await service.create(
        author,
        validInput({
          thumbnail: {
            buffer: Buffer.from("jpeg"),
            originalName: "vignette.jpg",
            mimeType: "image/jpeg",
            size: 4,
          },
        }),
      );

      assert.equal(storage.save.calls.length, 2);
      const [data] = animations.create.calls[0]!;
      assert.equal(data.thumbnailUrl, "/uploads/2026/01/file.jpg");
    });

    it("nettoie les fichiers si l'enregistrement échoue", async () => {
      const { service, animations, storage } = setup();
      animations.create = spy(async () => {
        throw new Error("base indisponible");
      });

      await assert.rejects(
        service.create(
          author,
          validInput({
            thumbnail: {
              buffer: Buffer.from("jpeg"),
              originalName: "vignette.jpg",
              mimeType: "image/jpeg",
              size: 4,
            },
          }),
        ),
        /base indisponible/,
      );

      assert.deepEqual(storage.remove.calls, [
        ["2026/01/file.gif"],
        ["2026/01/file.jpg"],
      ]);
    });

    it("refuse un format non pris en charge sans rien stocker", async () => {
      const { service, storage } = setup();

      await assertValidationError(
        service.create(
          author,
          validInput({
            file: {
              buffer: Buffer.from("txt"),
              originalName: "notes.txt",
              mimeType: "text/plain",
              size: 3,
            },
          }),
        ),
        "file",
        /MP4, WebM, GIF et WebP/,
      );

      assert.equal(storage.save.calls.length, 0);
    });

    it("refuse un fichier de plus de 50 Mo", async () => {
      const { service, storage } = setup();

      await assertValidationError(
        service.create(
          author,
          validInput({
            file: {
              buffer: Buffer.from("gif"),
              originalName: "enorme.gif",
              mimeType: "image/gif",
              size: MAX_ANIMATION_BYTES + 1,
            },
          }),
        ),
        "file",
        /50 Mo/,
      );

      assert.equal(storage.save.calls.length, 0);
    });

    it("refuse une durée supérieure à 60 secondes", async () => {
      const { service } = setup();

      await assertValidationError(
        service.create(author, validInput({ durationSec: 61 })),
        "durationSec",
        /60 secondes/,
      );
    });

    it("refuse une durée invalide", async () => {
      const { service } = setup();

      await assertValidationError(
        service.create(author, validInput({ durationSec: 0 })),
        "durationSec",
        /Impossible de déterminer/,
      );
    });

    it("refuse une miniature au mauvais format", async () => {
      const { service } = setup();

      await assertValidationError(
        service.create(
          author,
          validInput({
            thumbnail: {
              buffer: Buffer.from("gif"),
              originalName: "miniature.gif",
              mimeType: "image/gif",
              size: 3,
            },
          }),
        ),
        "thumbnail",
        /JPEG, PNG et WebP/,
      );
    });
  });

  describe("registerDownload", () => {
    it("refuse le téléchargement quand le créateur l'a désactivé", async () => {
      const { service, animations } = setup();
      animations.rows.set("a1", makeAnimation({ id: "a1", downloadsEnabled: false }));

      await assert.rejects(service.registerDownload("a1", null), ForbiddenError);
      assert.equal(animations.recordDownload.calls.length, 0);
    });

    it("enregistre le téléchargement autorisé et renvoie le chemin absolu", async () => {
      const { service, animations, storage } = setup();
      animations.rows.set(
        "a1",
        makeAnimation({ id: "a1", filePath: "2026/01/boucle.gif", fileName: "boucle.gif" }),
      );

      const download = await service.registerDownload("a1", other.id);

      assert.deepEqual(animations.recordDownload.calls[0], ["a1", other.id]);
      assert.deepEqual(storage.absolutePath.calls[0], ["2026/01/boucle.gif"]);
      assert.deepEqual(download, {
        absolutePath: "/srv/uploads/2026/01/boucle.gif",
        fileName: "boucle.gif",
      });
    });

    it("renvoie 404 pour une animation inconnue", async () => {
      const { service } = setup();

      await assert.rejects(service.registerDownload("inconnue", null), NotFoundError);
    });
  });

  describe("remove", () => {
    it("interdit la suppression par un autre utilisateur", async () => {
      const { service, animations, storage } = setup();
      animations.rows.set("a1", makeAnimation({ id: "a1", authorId: creator.id }));

      await assert.rejects(service.remove("a1", toPublicUser(other)), ForbiddenError);
      assert.equal(animations.delete.calls.length, 0);
      assert.equal(storage.remove.calls.length, 0);
    });

    it("supprime l'animation et ses fichiers pour son propriétaire", async () => {
      const { service, animations, storage } = setup();
      animations.rows.set(
        "a1",
        makeAnimation({
          id: "a1",
          authorId: creator.id,
          filePath: "2026/01/boucle.gif",
          thumbnailUrl: "/uploads/2026/01/miniature.jpg",
        }),
      );

      await service.remove("a1", author);

      assert.deepEqual(animations.delete.calls[0], ["a1"]);
      assert.deepEqual(storage.remove.calls, [
        ["2026/01/boucle.gif"],
        ["2026/01/miniature.jpg"],
      ]);
    });

    it("laisse un administrateur supprimer n'importe quelle animation", async () => {
      const { service, animations } = setup();
      animations.rows.set("a1", makeAnimation({ id: "a1", authorId: creator.id }));

      await service.remove("a1", toPublicUser(makeUser({ id: "admin-1", role: "admin" })));

      assert.equal(animations.delete.calls.length, 1);
    });
  });

  describe("list", () => {
    it("renvoie une page vide sans interroger la base si l'auteur est inconnu", async () => {
      const { service, animations } = setup();

      const page = await service.list({ author: "personne", limit: 12, offset: 0 });

      assert.deepEqual(page, { items: [], total: 0, limit: 12, offset: 0 });
      assert.equal(animations.list.calls.length, 0);
    });

    it("borne la limite et l'offset", async () => {
      const { service, animations } = setup();

      await service.list({ limit: 500, offset: -10 });

      const [query] = animations.list.calls[0]!;
      assert.equal(query.limit, 48);
      assert.equal(query.offset, 0);
    });

    it("transmet le visiteur pour calculer likedByMe", async () => {
      const { service, animations } = setup();

      await service.list({ viewerId: other.id, limit: 12, offset: 0 });

      const [query] = animations.list.calls[0]!;
      assert.equal(query.viewerId, other.id);
    });
  });

  describe("listFollowing", () => {
    it("renvoie une page vide sans abonnement", async () => {
      const { service, animations } = setup();

      const page = await service.listFollowing(other.id, { limit: 12, offset: 0 });

      assert.equal(page.total, 0);
      assert.equal(animations.list.calls.length, 0);
    });

    it("filtre sur les créateurs suivis", async () => {
      const { service, animations, subscriptions } = setup();
      subscriptions.pairs.add(`${other.id}>${creator.id}`);

      await service.listFollowing(other.id, { limit: 6, offset: 0 });

      const [query] = animations.list.calls[0]!;
      assert.deepEqual(query.authorIds, [creator.id]);
      assert.equal(query.viewerId, other.id);
      assert.equal(query.limit, 6);
    });
  });

  describe("getById", () => {
    it("incrémente les vues quand demandé", async () => {
      const { service, animations } = setup();
      animations.rows.set("a1", makeAnimation({ id: "a1", views: 4 }));

      const animation = await service.getById("a1", { countView: true });

      assert.deepEqual(animations.incrementViews.calls[0], ["a1"]);
      assert.equal(animation.views, 5);
    });

    it("ne compte pas de vue avec countView: false", async () => {
      const { service, animations } = setup();
      animations.rows.set("a1", makeAnimation({ id: "a1", views: 4 }));

      const animation = await service.getById("a1", { countView: false });

      assert.equal(animations.incrementViews.calls.length, 0);
      assert.equal(animation.views, 4);
    });

    it("renvoie 404 quand l'animation n'existe pas", async () => {
      const { service } = setup();

      await assert.rejects(service.getById("inconnue", { countView: false }), NotFoundError);
    });
  });

  describe("like / unlike", () => {
    it("ajoute puis retire un like de façon idempotente", async () => {
      const { service, animations } = setup();
      animations.rows.set("a1", makeAnimation({ id: "a1" }));

      assert.deepEqual(await service.like("a1", other.id), { liked: true, likesCount: 1 });
      assert.deepEqual(await service.like("a1", other.id), { liked: true, likesCount: 1 });
      assert.deepEqual(await service.unlike("a1", other.id), { liked: false, likesCount: 0 });
      assert.deepEqual(await service.unlike("a1", other.id), { liked: false, likesCount: 0 });
    });

    it("renvoie 404 pour une animation inconnue", async () => {
      const { service } = setup();

      await assert.rejects(service.like("inconnue", other.id), NotFoundError);
    });
  });
});
