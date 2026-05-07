import type { Chunker } from "../../domain/contracts.js";
import type { ChunkRecord } from "../../domain/types.js";

export class FixedWindowChunker implements Chunker {
  constructor(
    private readonly chunkSize = 1200,
    private readonly overlap = 200,
  ) {}

  split(text: string, sourceLabel: string): ChunkRecord[] {
    const normalized = text.replace(/\s+/g, " ").trim();
    if (!normalized) {
      return [];
    }

    const chunks: ChunkRecord[] = [];
    let index = 0;
    let start = 0;

    while (start < normalized.length) {
      const end = Math.min(start + this.chunkSize, normalized.length);
      const slice = normalized.slice(start, end).trim();

      if (slice) {
        chunks.push({
          chunkIndex: index,
          content: slice,
          sourceLabel,
          pageNumber: null,
        });
        index += 1;
      }

      if (end >= normalized.length) {
        break;
      }

      start = Math.max(end - this.overlap, start + 1);
    }

    return chunks;
  }
}
