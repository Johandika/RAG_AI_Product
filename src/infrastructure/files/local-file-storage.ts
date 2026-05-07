import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

export class LocalFileStorage {
  constructor(private readonly rootDir: string) {}

  async save(params: {
    sessionId: string;
    fileName: string;
    content: Buffer;
  }): Promise<{ relativePath: string; absolutePath: string }> {
    const safeName = params.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const folder = path.join(this.rootDir, params.sessionId);
    await mkdir(folder, { recursive: true });

    const uniqueName = `${Date.now()}-${safeName}`;
    const absolutePath = path.join(folder, uniqueName);
    await writeFile(absolutePath, params.content);

    return {
      relativePath: path.relative(process.cwd(), absolutePath),
      absolutePath,
    };
  }

  async deleteByRelativePath(relativePath: string): Promise<void> {
    const absolutePath = path.resolve(relativePath);

    await rm(absolutePath, {
      force: true,
    });
  }

  async deleteSessionDirectory(sessionId: string): Promise<void> {
    const absolutePath = path.join(this.rootDir, sessionId);

    await rm(absolutePath, {
      recursive: true,
      force: true,
    });
  }
}
