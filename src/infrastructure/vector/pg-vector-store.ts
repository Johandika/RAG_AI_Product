import { and, eq, inArray, sql } from "drizzle-orm";

import { db } from "../database/client.js";
import { documentChunks, documents } from "../database/schema.js";
import type { VectorStore } from "../../domain/contracts.js";
import type { RetrievedChunk } from "../../domain/types.js";

const vectorLiteral = (embedding: number[]) => `[${embedding.join(",")}]`;

export class PgVectorStore implements VectorStore {
  async replaceDocumentChunks(input: {
    sessionId: string;
    documentId: string;
    documentName: string;
    chunks: Array<{
      chunkIndex: number;
      content: string;
      sourceLabel: string;
      pageNumber: number | null;
      embedding: number[];
    }>;
  }): Promise<void> {
    await db.delete(documentChunks).where(eq(documentChunks.documentId, input.documentId));

    if (input.chunks.length === 0) {
      return;
    }

    await db.insert(documentChunks).values(
      input.chunks.map((chunk) => ({
        documentId: input.documentId,
        sessionId: input.sessionId,
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
        sourceLabel: chunk.sourceLabel,
        pageNumber: chunk.pageNumber,
        embedding: vectorLiteral(chunk.embedding),
      })),
    );
  }

  async searchRelevantChunks(input: {
    sessionId: string;
    embedding: number[];
    topK: number;
    documentIds?: string[];
  }): Promise<RetrievedChunk[]> {
    const queryVector = vectorLiteral(input.embedding);
    const scoreSql = sql<number>`1 - (${documentChunks.embedding} <=> ${queryVector}::vector)`;
    const whereClause =
      input.documentIds && input.documentIds.length > 0
        ? and(
            eq(documentChunks.sessionId, input.sessionId),
            inArray(documentChunks.documentId, input.documentIds),
          )
        : eq(documentChunks.sessionId, input.sessionId);

    const rows = await db
      .select({
        id: documentChunks.id,
        documentId: documentChunks.documentId,
        documentName: documents.originalName,
        sourceLabel: documentChunks.sourceLabel,
        chunkIndex: documentChunks.chunkIndex,
        pageNumber: documentChunks.pageNumber,
        content: documentChunks.content,
        score: scoreSql,
      })
      .from(documentChunks)
      .innerJoin(documents, and(eq(documents.id, documentChunks.documentId)))
      .where(whereClause)
      .orderBy(sql`${documentChunks.embedding} <=> ${queryVector}::vector`)
      .limit(input.topK);

    return rows.map((row) => ({
      ...row,
      pageNumber: row.pageNumber ?? null,
      score: Number(row.score),
    }));
  }

  async listSessionChunks(input: {
    sessionId: string;
    documentIds?: string[];
  }): Promise<RetrievedChunk[]> {
    const whereClause =
      input.documentIds && input.documentIds.length > 0
        ? and(
            eq(documentChunks.sessionId, input.sessionId),
            inArray(documentChunks.documentId, input.documentIds),
          )
        : eq(documentChunks.sessionId, input.sessionId);

    const rows = await db
      .select({
        id: documentChunks.id,
        documentId: documentChunks.documentId,
        documentName: documents.originalName,
        sourceLabel: documentChunks.sourceLabel,
        chunkIndex: documentChunks.chunkIndex,
        pageNumber: documentChunks.pageNumber,
        content: documentChunks.content,
      })
      .from(documentChunks)
      .innerJoin(documents, and(eq(documents.id, documentChunks.documentId)))
      .where(whereClause)
      .orderBy(documents.originalName, documentChunks.chunkIndex);

    return rows.map((row) => ({
      ...row,
      pageNumber: row.pageNumber ?? null,
      score: 1,
    }));
  }
}
