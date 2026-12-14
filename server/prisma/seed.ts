import "dotenv/config";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import gifenc from "gifenc";
import { env } from "../src/config/env.js";

// gifenc est distribué en CommonJS : l'import nommé n'est pas détecté par Node.
const { GIFEncoder } = gifenc;

/**
 * Jeu de données de démonstration.
 *
 * Les animations sont de vrais GIF générés ici même (encodeur LZW minimal) :
 * aucune ressource externe n'est nécessaire et le rendu fonctionne dans le
 * lecteur comme dans le fil.
 *
 * Lancement : npm run db:seed (après npm run db:push).
 * Comptes créés : mot de passe commun « demo12345 ».
 */

const prisma = new PrismaClient();

const WIDTH = 480;
const HEIGHT = 270;
const FRAME_COUNT = 12;
const FRAME_DELAY_CS = 9; // 90 ms

// Palette commune à toutes les boucles.
const PALETTE: ReadonlyArray<readonly [number, number, number]> = [
  [7, 6, 11], // encre profonde
  [22, 19, 33], // grille
  [200, 255, 77], // vert acide
  [124, 58, 237], // violet
  [232, 121, 249], // fuchsia
  [245, 245, 250], // blanc cassé
  [63, 63, 70], // gris
  [20, 184, 166], // turquoise
];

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
    title: "Boucle acide",
    description: "Un anneau vert qui respire sur fond d'encre. Idéal pour tester le lecteur.",
    category: "Animation",
    tags: "boucle, neon, acide",
    author: 0,
    seed: 1,
    views: 128,
    downloadsEnabled: true,
    ageInDays: 1,
  },
  {
    title: "Nébuleuse liquide",
    description: "Des bandes violettes qui dérivent lentement, comme une nébuleuse en bocal.",
    category: "3D",
    tags: "espace, lente, violet",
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
    title: "Grille néon",
    description: "Grille en perspective et halo acide. Téléchargement volontairement désactivé.",
    category: "Motion design",
    tags: "grille, neon, boucle",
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
    title: "Fracture violette",
    description: "Une forme qui se brise et se recolle, en boucle parfaite.",
    category: "Motion design",
    tags: "violet, forme, contraste",
    author: 2,
    seed: 6,
    views: 154,
    downloadsEnabled: true,
    ageInDays: 11,
  },
];

// ---------------------------------------------------------------------------
// Encodage GIF (palette fixe, boucle infinie).
// ---------------------------------------------------------------------------

function buildGif(frames: Uint8Array[]): Buffer {
  const palette = PALETTE.map((color) => [...color]);
  const encoder = GIFEncoder();

  frames.forEach((frame, index) => {
    encoder.writeFrame(frame, WIDTH, HEIGHT, {
      palette: index === 0 ? palette : undefined,
      delay: FRAME_DELAY_CS * 10,
      repeat: 0,
    });
  });

  encoder.finish();
  return Buffer.from(encoder.bytes());
}

function renderFrame(seed: number, frameIndex: number): Uint8Array {
  const progress = frameIndex / FRAME_COUNT;
  const angle = progress * Math.PI * 2;
  const centerX = WIDTH / 2 + Math.cos(angle + seed) * 90;
  const centerY = HEIGHT / 2 + Math.sin(angle * 2 + seed) * 46;
  const radius = 62 + Math.sin(angle * 3 + seed) * 14;
  const pixels = new Uint8Array(WIDTH * HEIGHT);

  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      let color = y % 54 < 2 || x % 54 < 2 ? 1 : 0;

      const dx = x - centerX;
      const dy = y - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < radius + 8 && distance > radius - 8) {
        color = 2;
      } else if (distance <= radius - 8) {
        const ring = Math.floor(distance / 14 + progress * 3) % 3;
        color = ring === 0 ? 3 : ring === 1 ? 4 : 7;
      }

      // Éclats déterministes : même image à chaque rendu.
      if ((x * 7 + y * 13 + frameIndex * 31 + seed * 17) % 1009 < 4) {
        color = 5;
      }

      pixels[y * WIDTH + x] = color;
    }
  }

  return pixels;
}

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
    const frames = Array.from({ length: FRAME_COUNT }, (_, frameIndex) =>
      renderFrame(demo.seed, frameIndex),
    );
    const gif = buildGif(frames);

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
        durationSec: (FRAME_COUNT * FRAME_DELAY_CS) / 100,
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
