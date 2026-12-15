import "dotenv/config";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { env } from "../src/config/env.js";
import { GIF_DURATION_SEC, buildLoop } from "./gif-renderer.js";

/**
 * Jeu de données de démonstration.
 *
 * Les animations sont de vrais GIF générés localement (voir gif-renderer.ts) :
 * aucune ressource externe n'est nécessaire et le rendu fonctionne dans le
 * lecteur comme dans le fil.
 *
 * Lancement : npm run db:seed (après npm run db:push).
 * Comptes créés : mot de passe commun « demo12345 ».
 */

const prisma = new PrismaClient();

const DEMO_PASSWORD = "demo12345";

interface DemoUser {
  email: string;
  username: string;
  displayName: string;
  bio: string;
}

interface DemoAnimation {
  title: string;
  description: string;
  category: string;
  tags: string;
  author: number; // index dans DEMO_USERS
  seed: number;
  views: number;
  downloadsEnabled: boolean;
  ageInDays: number;
}

const DEMO_USERS: DemoUser[] = [
  {
    email: "lina@duc-motion.local",
    username: "lina.boucle",
    displayName: "Lina Moreau",
    bio: "Boucles organiques et lumière liquide. Je publie une animation par semaine.",
  },
  {
    email: "noah@duc-motion.local",
    username: "noah.pixel",
    displayName: "Noah Petit",
    bio: "Pixel art, gifs qui clignotent et nostalgie d'écran cathodique.",
  },
  {
    email: "sana@duc-motion.local",
    username: "sana.frames",
    displayName: "Sana Diallo",
    bio: "Motion design minimal : formes franches, contrastes et respiration.",
  },
];

const DEMO_ANIMATIONS: DemoAnimation[] = [
  {
    title: "Boucle vive",
    description: "Un anneau vermillon qui respire sur fond d'encre. Idéal pour tester le lecteur.",
    category: "Animation",
    tags: "boucle, contraste, minimal",
    author: 0,
    seed: 1,
    views: 128,
    downloadsEnabled: true,
    ageInDays: 1,
  },
  {
    title: "Nébuleuse",
    description: "Des bandes terreuses qui dérivent lentement, comme une nébuleuse en bocal.",
    category: "3D",
    tags: "espace, lente, organique",
    author: 0,
    seed: 2,
    views: 342,
    downloadsEnabled: true,
    ageInDays: 3,
  },
  {
    title: "Pixels qui dansent",
    description: "Petit gif rétro : une grille de pixels pulse au rythme de la boucle.",
    category: "Animation",
    tags: "pixel, retro, gif",
    author: 1,
    seed: 3,
    views: 96,
    downloadsEnabled: true,
    ageInDays: 4,
  },
  {
    title: "Grille",
    description: "Grille en perspective et accent vermillon. Téléchargement volontairement désactivé.",
    category: "Motion design",
    tags: "grille, perspective, boucle",
    author: 1,
    seed: 4,
    views: 211,
    downloadsEnabled: false,
    ageInDays: 6,
  },
  {
    title: "Portrait en boucle",
    description: "Silhouette abstraite qui se recompose image par image.",
    category: "Court-métrage",
    tags: "portrait, minimal, contraste",
    author: 2,
    seed: 5,
    views: 87,
    downloadsEnabled: true,
    ageInDays: 8,
  },
  {
    title: "Fracture",
    description: "Une forme qui se brise et se recolle, en boucle parfaite.",
    category: "Motion design",
    tags: "forme, contraste, boucle",
    author: 2,
    seed: 6,
    views: 154,
    downloadsEnabled: true,
    ageInDays: 11,
  },
];

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const passwordHash = await hash(DEMO_PASSWORD, 12);

  const users = await Promise.all(
    DEMO_USERS.map((user) =>
      prisma.user.upsert({
        where: { email: user.email },
        update: {
          username: user.username,
          displayName: user.displayName,
          bio: user.bio,
        },
        create: {
          ...user,
          passwordHash,
        },
      }),
    ),
  );

  const authorIds = users.map((user) => user.id);
  const stale = await prisma.animation.findMany({
    where: { authorId: { in: authorIds } },
    select: { filePath: true },
  });

  await prisma.animation.deleteMany({ where: { authorId: { in: authorIds } } });

  for (const animation of stale) {
    await unlink(path.resolve(env.uploadsDir, animation.filePath)).catch(() => undefined);
  }

  const created = [];

  for (const [index, demo] of DEMO_ANIMATIONS.entries()) {
    const gif = buildLoop(demo.seed);

    const now = new Date(Date.now() - demo.ageInDays * 24 * 60 * 60 * 1000);
    const folder = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
    const relativePath = `${folder}/${randomUUID()}.gif`;
    const absolutePath = path.resolve(env.uploadsDir, relativePath);

    await mkdir(path.dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, gif);

    const author = users[demo.author]!;
    const likers = authorIds.filter((userId) => userId !== author.id);
    const likeCount = Math.min(likers.length, (index % 3) + 1);

    const animation = await prisma.animation.create({
      data: {
        title: demo.title,
        description: demo.description,
        category: demo.category,
        tags: demo.tags,
        filePath: relativePath,
        fileName: `${demo.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.gif`,
        mimeType: "image/gif",
        sizeBytes: gif.byteLength,
        durationSec: GIF_DURATION_SEC,
        thumbnailUrl: null,
        views: demo.views,
        downloadsEnabled: demo.downloadsEnabled,
        createdAt: now,
        updatedAt: now,
        authorId: author.id,
        likes: {
          create: likers.slice(0, likeCount).map((userId) => ({ userId })),
        },
        downloads: {
          create: [
            { userId: likers[0] ?? null },
            { userId: null },
          ],
        },
      },
    });

    created.push(animation);
  }

  const [lina, noah, sana] = users;
  await Promise.all([
    prisma.subscription.upsert({
      where: { subscriberId_creatorId: { subscriberId: lina!.id, creatorId: noah!.id } },
      update: {},
      create: { subscriberId: lina!.id, creatorId: noah!.id },
    }),
    prisma.subscription.upsert({
      where: { subscriberId_creatorId: { subscriberId: lina!.id, creatorId: sana!.id } },
      update: {},
      create: { subscriberId: lina!.id, creatorId: sana!.id },
    }),
    prisma.subscription.upsert({
      where: { subscriberId_creatorId: { subscriberId: noah!.id, creatorId: lina!.id } },
      update: {},
      create: { subscriberId: noah!.id, creatorId: lina!.id },
    }),
    prisma.subscription.upsert({
      where: { subscriberId_creatorId: { subscriberId: sana!.id, creatorId: lina!.id } },
      update: {},
      create: { subscriberId: sana!.id, creatorId: lina!.id },
    }),
  ]);

  console.log(`Seed terminé : ${users.length} comptes, ${created.length} animations.`);
  console.log("Connexion de démonstration : lina@duc-motion.local / demo12345");
  console.log("Dossier des fichiers :", path.resolve(env.uploadsDir));
}

main()
  .catch((error) => {
    console.error("Échec du seed :", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
