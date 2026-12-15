import gifenc from "gifenc";

// gifenc est distribué en CommonJS : l'import nommé n'est pas détecté par Node.
const { GIFEncoder } = gifenc;

export const GIF_SCALE = 2;
export const GIF_WIDTH = 480 * GIF_SCALE;
export const GIF_HEIGHT = 270 * GIF_SCALE;
export const GIF_FRAME_COUNT = 12;
export const GIF_FRAME_DELAY_CS = 9; // 90 ms

/** Palette commune aux boucles générées (encre chaude + vermillon). */
export const GIF_PALETTE: ReadonlyArray<readonly [number, number, number]> = [
  [11, 10, 9], // encre profonde
  [34, 30, 23], // grille
  [255, 106, 61], // vermillon
  [244, 239, 228], // ivoire
  [138, 119, 70], // laiton
  [255, 160, 122], // pêche
  [87, 83, 74], // gris chaud
  [237, 78, 30], // terre cuite
];

const INK = 0;
const GRID = 1;
const EMBER = 2;
const BONE = 3;
const BRASS = 4;
const PEACH = 5;
const ASH = 6;
const CLAY = 7;

const GRID_STEP = 54 * GIF_SCALE;

type Motif = "orbit" | "wave" | "lattice";

const MOTIFS: readonly Motif[] = ["orbit", "wave", "lattice"];

/** Trois motifs distincts, choisis de façon déterministe à partir de la graine. */
function motifFor(seed: number): Motif {
  const index = ((Math.round(seed) % MOTIFS.length) + MOTIFS.length) % MOTIFS.length;
  return MOTIFS[index]!;
}

function backdrop(x: number, y: number): number {
  return y % GRID_STEP < 2 || x % GRID_STEP < 2 ? GRID : INK;
}

/** Anneau qui orbite, cœur strié en rotation. */
function orbitAt(x: number, y: number, seed: number, progress: number, angle: number): number {
  const centerX = GIF_WIDTH / 2 + Math.cos(angle + seed) * 84 * GIF_SCALE;
  const centerY = GIF_HEIGHT / 2 + Math.sin(angle * 2 + seed) * 42 * GIF_SCALE;
  const radius = (64 + Math.sin(angle * 3 + seed) * 12) * GIF_SCALE;

  const dx = x - centerX;
  const dy = y - centerY;
  const distance = Math.sqrt(dx * dx + dy * dy);

  const edge = 7 * GIF_SCALE;
  if (distance < radius + edge && distance > radius - edge) return EMBER;
  if (distance <= radius - edge) {
    const ring = Math.floor(distance / (14 * GIF_SCALE) + progress * 3) % 3;
    return ring === 0 ? BONE : ring === 1 ? BRASS : CLAY;
  }
  return INK;
}

/** Lignes horizontales qui ondulent, une seule ligne vermillon. */
function waveAt(x: number, y: number, seed: number, angle: number): number {
  const phase = angle + seed * 0.7;
  const unit = x / GIF_WIDTH;

  for (let band = -3; band <= 3; band += 1) {
    const falloff = 1 - Math.abs(band) * 0.14;
    const line =
      GIF_HEIGHT / 2 +
      band * 30 * GIF_SCALE +
      Math.sin(unit * Math.PI * 2 + phase + band * 0.55) * 44 * falloff * GIF_SCALE;

    if (Math.abs(y - line) < 5 * GIF_SCALE) {
      if (band === 0) return EMBER;
      return Math.abs(band) === 1 ? BONE : BRASS;
    }
  }

  if (Math.abs(x - GIF_WIDTH / 2) < 1 * GIF_SCALE) return ASH;
  return INK;
}

/** Grille de carrés qui respire en diagonale. */
function latticeAt(x: number, y: number, seed: number, angle: number): number {
  const cell = 48 * GIF_SCALE;
  const column = Math.floor(x / cell);
  const row = Math.floor(y / cell);
  const localX = (x % cell) - cell / 2;
  const localY = (y % cell) - cell / 2;

  const pulse = Math.sin(angle + (column + row) * 0.62 + seed);
  const half = (6 + 7 * (0.5 + 0.5 * pulse)) * GIF_SCALE;

  if (Math.abs(localX) < half && Math.abs(localY) < half) {
    if ((column + row) % 5 === 0) return EMBER;
    return pulse > 0 ? BONE : BRASS;
  }

  return INK;
}

export function renderFrame(seed: number, frameIndex: number): Uint8Array {
  const progress = frameIndex / GIF_FRAME_COUNT;
  const angle = progress * Math.PI * 2;
  const motif = motifFor(seed);
  const pixels = new Uint8Array(GIF_WIDTH * GIF_HEIGHT);

  for (let y = 0; y < GIF_HEIGHT; y += 1) {
    for (let x = 0; x < GIF_WIDTH; x += 1) {
      const base = backdrop(x, y);
      let color =
        motif === "orbit"
          ? orbitAt(x, y, seed, progress, angle)
          : motif === "wave"
            ? waveAt(x, y, seed, angle)
            : latticeAt(x, y, seed, angle);

      // Les éclats ne salissent que le fond, jamais les formes.
      if (color === INK && (x * 7 + y * 13 + frameIndex * 31 + seed * 17) % 1009 < 3) {
        color = PEACH;
      }

      pixels[y * GIF_WIDTH + x] = base === GRID && color === INK ? GRID : color;
    }
  }

  return pixels;
}

export function buildGif(frames: Uint8Array[]): Buffer {
  const palette = GIF_PALETTE.map((color) => [...color]);
  const encoder = GIFEncoder();

  frames.forEach((frame, index) => {
    encoder.writeFrame(frame, GIF_WIDTH, GIF_HEIGHT, {
      palette: index === 0 ? palette : undefined,
      delay: GIF_FRAME_DELAY_CS * 10,
      repeat: 0,
    });
  });

  encoder.finish();
  return Buffer.from(encoder.bytes());
}

/** Boucle complète, prête à être écrite sur disque. */
export function buildLoop(seed: number): Buffer {
  const frames = Array.from({ length: GIF_FRAME_COUNT }, (_, frameIndex) =>
    renderFrame(seed, frameIndex),
  );

  return buildGif(frames);
}

export const GIF_DURATION_SEC = (GIF_FRAME_COUNT * GIF_FRAME_DELAY_CS) / 100;
