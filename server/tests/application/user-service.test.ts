import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { UserService } from "../../src/application/user-service.js";
import { ForbiddenError, NotFoundError } from "../../src/domain/errors.js";
import { toPublicUser } from "../../src/domain/models.js";
import {
  createPasswordHasher,
  createProfileReader,
  createSessionRepository,
  createSubscriptionRepository,
  createTokenGenerator,
  createUserRepository,
  makeUser,
} from "../helpers/fakes.js";

const creator = makeUser();
const other = makeUser({
  id: "user-2",
  email: "autre@duc-motion.local",
  username: "autre",
  displayName: "Autre Personne",
});
const actor = toPublicUser(other);

function setup() {
  const users = createUserRepository([creator, other]);
  const profiles = createProfileReader([creator, other]);
  const sessions = createSessionRepository();
  const subscriptions = createSubscriptionRepository();
  const passwordHasher = createPasswordHasher();
  const tokens = createTokenGenerator();
  const service = new UserService({
    users,
    profiles,
    sessions,
    subscriptions,
    passwordHasher,
    tokens,
  });

  return { users, profiles, sessions, subscriptions, passwordHasher, tokens, service };
}

describe("UserService", () => {
  describe("getPublicProfile", () => {
    it("renvoie 404 pour un créateur inconnu", async () => {
      const { service } = setup();

      await assert.rejects(service.getPublicProfile("personne"), NotFoundError);
    });

    it("indique si le visiteur est abonné", async () => {
      const { service, subscriptions } = setup();
      subscriptions.pairs.add(`${other.id}>${creator.id}`);

      const profile = await service.getPublicProfile("creator", other.id);

      assert.equal(profile.isFollowing, true);
      assert.equal(profile.username, "creator");
    });

    it("ne se considère jamais abonné à soi-même", async () => {
      const { service, subscriptions } = setup();
      subscriptions.pairs.add(`${creator.id}>${creator.id}`);

      const profile = await service.getPublicProfile("creator", creator.id);

      assert.equal(profile.isFollowing, false);
    });
  });

  describe("subscribe", () => {
    it("interdit de s'abonner à soi-même", async () => {
      const { service } = setup();

      await assert.rejects(service.subscribe(toPublicUser(creator), "creator"), ForbiddenError);
    });

    it("renvoie 404 pour un créateur inconnu", async () => {
      const { service } = setup();

      await assert.rejects(service.subscribe(actor, "personne"), NotFoundError);
    });

    it("crée l'abonnement et renvoie le nombre d'abonnés", async () => {
      const { service, subscriptions } = setup();

      const result = await service.subscribe(actor, "creator");

      assert.deepEqual(subscriptions.create.calls[0], [other.id, creator.id]);
      assert.deepEqual(result, { following: true, followersCount: 1 });
    });
  });

  describe("unsubscribe", () => {
    it("supprime l'abonnement et renvoie le compteur à jour", async () => {
      const { service, subscriptions } = setup();
      subscriptions.pairs.add(`${other.id}>${creator.id}`);

      const result = await service.unsubscribe(actor, "creator");

      assert.deepEqual(subscriptions.delete.calls[0], [other.id, creator.id]);
      assert.deepEqual(result, { following: false, followersCount: 0 });
    });
  });

  describe("updateProfile", () => {
    it("nettoie les espaces avant d'enregistrer", async () => {
      const { service, users } = setup();

      const updated = await service.updateProfile(other.id, {
        displayName: "  Nouveau Nom  ",
        bio: "  Une bio.  ",
      });

      assert.deepEqual(users.update.calls[0], [
        other.id,
        { displayName: "Nouveau Nom", bio: "Une bio." },
      ]);
      assert.equal(updated.displayName, "Nouveau Nom");
    });
  });

  describe("changePassword", () => {
    it("refuse un mot de passe actuel incorrect", async () => {
      const { service, sessions } = setup();

      await assert.rejects(
        service.changePassword(other.id, "mauvais", "nouveaupass123"),
        ForbiddenError,
      );
      assert.equal(sessions.deleteAllForUser.calls.length, 0);
    });

    it("met à jour le mot de passe et conserve la session courante", async () => {
      const { service, users, sessions, passwordHasher } = setup();

      await service.changePassword(other.id, "password123", "nouveaupass123", "session-token");

      assert.deepEqual(passwordHasher.hash.calls[0], ["nouveaupass123"]);
      assert.deepEqual(users.update.calls[0], [
        other.id,
        { passwordHash: "hashed:nouveaupass123" },
      ]);
      assert.deepEqual(sessions.deleteAllForUser.calls[0], [other.id, "hash:session-token"]);
    });

    it("invalide toutes les sessions sans jeton courant", async () => {
      const { service, sessions } = setup();

      await service.changePassword(other.id, "password123", "nouveaupass123");

      assert.deepEqual(sessions.deleteAllForUser.calls[0], [other.id, undefined]);
    });
  });
});
