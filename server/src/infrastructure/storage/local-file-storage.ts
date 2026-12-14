import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { FileStorage, StoredFile } from "../../application/ports.js";

export class LocalFileStorage implements FileStorage {
  constructor(private readonly rootDir: string) {}

  async save(buffer: Buffer, extension: string): Promise<StoredFile> {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const relativePath = path.posix.join(
      String(now.getFullYear()),
      month,
      `${randomUUID()}${extension}`,
    );

    const absolutePath = this.absolutePath(relativePath);
    await mkdir(path.dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, buffer);

    return { path: relativePath, url: `/uploads/${relativePath}` };
  }

  async remove(filePath: string): Promise<void> {
    await unlink(this.absolutePath(filePath)).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
    });
  }

  absolutePath(filePath: string): string {
    const root = path.resolve(this.rootDir);
    const resolved = path.resolve(root, filePath);

    if (resolved !== root && !resolved.startsWith(root + path.sep)) {
      throw new Error("Chemin de fichier invalide.");
    }

    return resolved;
  }
}
