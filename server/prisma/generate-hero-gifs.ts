import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildLoop } from "./gif-renderer.js";

/**
 * Génère les trois boucles affichées dans le héros de la page d'accueil.
 * Ce sont de vrais GIF animés, servis statiquement par le client.
 *
 * Lancement : npm run assets:hero --workspace server
 */

const here = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.resolve(here, "..", "..", "client", "public", "demo");
// Graines choisies pour donner trois motifs différents : orbite, onde, treillis.
const seeds = [12, 22, 17];

await mkdir(outputDir, { recursive: true });

for (const [index, seed] of seeds.entries()) {
  const name = `loop-${String(index + 1).padStart(2, "0")}.gif`;
  const file = path.join(outputDir, name);
  const gif = buildLoop(seed);
  await writeFile(file, gif);
  console.log(`${name} — ${(gif.byteLength / 1024).toFixed(1)} Ko`);
}

console.log("Boucles du héros générées dans", outputDir);
