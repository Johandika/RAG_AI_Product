import { Inject, Injectable, InternalServerErrorException } from "@nestjs/common";
import { and, desc, eq, inArray } from "drizzle-orm";

import { db } from "../../infrastructure/database/client.js";
import { documents } from "../../infrastructure/database/schema.js";
import { LocalFileStorage } from "../../infrastructure/files/local-file-storage.js";

@Injectable()
export class DocumentService {
  constructor(
    @Inject(LocalFileStorage) private readonly fileStorage: LocalFileStorage,
  ) {}

  async createAndStore(params: {
    sessionId: string;
    fileName: string;
    mimeType: string;
    bytes: Buffer;
    productCode?: string;
  }) {
    const saved = await this.fileStorage.save({
      sessionId: params.sessionId,
      fileName: params.fileName,
      content: params.bytes,
    });

    const [document] = await db
      .insert(documents)
      .values({
        sessionId: params.sessionId,
        productCode: params.productCode ?? null,
        originalName: params.fileName,
        mimeType: params.mimeType,
        storagePath: saved.relativePath,
        byteSize: params.bytes.byteLength,
        status: "processing",
      })
      .returning();

    if (!document) {
      throw new InternalServerErrorException("Failed to create document record");
    }

    return {
      document,
      absolutePath: saved.absolutePath,
    };
  }

  async markReady(params: {
    documentId: string;
    extractionMetadata: Record<string, unknown>;
  }) {
    const [document] = await db
      .update(documents)
      .set({
        status: "ready",
        extractionMetadata: params.extractionMetadata,
      })
      .where(eq(documents.id, params.documentId))
      .returning();

    if (!document) {
      throw new InternalServerErrorException("Failed to update document status");
    }

    return document;
  }

  async markFailed(documentId: string, reason: string) {
    await db
      .update(documents)
      .set({
        status: "failed",
        extractionMetadata: { error: reason },
      })
      .where(eq(documents.id, documentId));
  }

  async listBySession(sessionId: string) {
    return db
      .select()
      .from(documents)
      .where(eq(documents.sessionId, sessionId))
      .orderBy(desc(documents.createdAt));
  }

  async getByIdInSession(sessionId: string, documentId: string) {
    const [document] = await db
      .select()
      .from(documents)
      .where(and(eq(documents.sessionId, sessionId), eq(documents.id, documentId)))
      .limit(1);

    return document ?? null;
  }

  async deleteOneInSession(sessionId: string, documentId: string) {
    const document = await this.getByIdInSession(sessionId, documentId);
    if (!document) {
      return null;
    }

    const [deletedDocument] = await db
      .delete(documents)
      .where(and(eq(documents.sessionId, sessionId), eq(documents.id, documentId)))
      .returning();

    if (!deletedDocument) {
      throw new InternalServerErrorException("Failed to delete document record");
    }

    await this.fileStorage.deleteByRelativePath(deletedDocument.storagePath);

    return deletedDocument;
  }

  async deleteManyInSession(sessionId: string, documentIds: string[]) {
    const documentsToDelete =
      documentIds.length === 0
        ? []
        : await db
            .select()
            .from(documents)
            .where(
              and(
                eq(documents.sessionId, sessionId),
                inArray(documents.id, documentIds),
              ),
            );

    if (documentsToDelete.length === 0) {
      return {
        deletedCount: 0,
        deletedDocuments: [],
      };
    }

    const deletedDocuments = await db
      .delete(documents)
      .where(
        and(
          eq(documents.sessionId, sessionId),
          inArray(
            documents.id,
            documentsToDelete.map((document) => document.id),
          ),
        ),
      )
      .returning();

    for (const document of deletedDocuments) {
      await this.fileStorage.deleteByRelativePath(document.storagePath);
    }

    return {
      deletedCount: deletedDocuments.length,
      deletedDocuments,
    };
  }
}
