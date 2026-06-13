import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  Inject,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Res,
  Body,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { AnyFilesInterceptor } from "@nestjs/platform-express";
import type { Response } from "express";
import path from "node:path";

import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import { env } from "../../config/env.js";
import { KnowledgeService } from "../knowledge/knowledge.service.js";
import { SessionService } from "../session/session.service.js";
import { deleteDocumentsSchema, type DeleteDocumentsInput } from "./document.schemas.js";
import { DocumentService } from "./document.service.js";

@Controller("api/sessions/:sessionId/documents")
export class DocumentController {
  constructor(
    @Inject(SessionService) private readonly sessionService: SessionService,
    @Inject(DocumentService) private readonly documentService: DocumentService,
    @Inject(KnowledgeService) private readonly knowledgeService: KnowledgeService,
  ) {}

  @Get()
  async list(@Param("sessionId", new ParseUUIDPipe()) sessionId: string) {
    const session = await this.sessionService.getById(sessionId);
    if (!session) {
      throw new NotFoundException("Session not found");
    }

    return this.documentService.listBySession(sessionId);
  }

  @Get(":documentId")
  async getById(
    @Param("sessionId", new ParseUUIDPipe()) sessionId: string,
    @Param("documentId", new ParseUUIDPipe()) documentId: string,
  ) {
    const session = await this.sessionService.getById(sessionId);
    if (!session) {
      throw new NotFoundException("Session not found");
    }

    const document = await this.documentService.getByIdInSession(sessionId, documentId);
    if (!document) {
      throw new NotFoundException("Document not found in this session");
    }

    return document;
  }

  @Get(":documentId/content")
  async getContent(
    @Param("sessionId", new ParseUUIDPipe()) sessionId: string,
    @Param("documentId", new ParseUUIDPipe()) documentId: string,
    @Res() response: Response,
  ) {
    const session = await this.sessionService.getById(sessionId);
    if (!session) {
      throw new NotFoundException("Session not found");
    }

    const document = await this.documentService.getByIdInSession(sessionId, documentId);
    if (!document) {
      throw new NotFoundException("Document not found in this session");
    }

    response.setHeader("Content-Type", document.mimeType || "application/octet-stream");
    response.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(document.originalName)}"`,
    );

    return response.sendFile(path.resolve(document.storagePath));
  }

  @Delete(":documentId")
  async deleteOne(
    @Param("sessionId", new ParseUUIDPipe()) sessionId: string,
    @Param("documentId", new ParseUUIDPipe()) documentId: string,
  ) {
    const session = await this.sessionService.getById(sessionId);
    if (!session) {
      throw new NotFoundException("Session not found");
    }

    const deletedDocument = await this.documentService.deleteOneInSession(
      sessionId,
      documentId,
    );

    if (!deletedDocument) {
      throw new NotFoundException("Document not found in this session");
    }

    return {
      message: "Document deleted successfully",
      deletedDocument,
    };
  }

  @Delete()
  async deleteMany(
    @Param("sessionId", new ParseUUIDPipe()) sessionId: string,
    @Body(new ZodValidationPipe(deleteDocumentsSchema))
    body: DeleteDocumentsInput,
  ) {
    const session = await this.sessionService.getById(sessionId);
    if (!session) {
      throw new NotFoundException("Session not found");
    }

    return this.documentService.deleteManyInSession(
      sessionId,
      body.documentIds,
    );
  }

  @Post()
  @UseInterceptors(AnyFilesInterceptor({
    limits: {
      fileSize: 1024 * 1024 * 1024,
      files: 1,
    },
  }))
  async upload(
    @Param("sessionId", new ParseUUIDPipe()) sessionId: string,
    @UploadedFiles()
    files?: Array<{
      originalname: string;
      mimetype: string;
      buffer: Buffer;
      fieldname: string;
    }>,
  ) {
    const session = await this.sessionService.getById(sessionId);
    if (!session) {
      throw new NotFoundException("Session not found");
    }

    const file = files?.find((entry) => entry.fieldname === "file") ?? files?.[0];

    if (!file) {
      throw new BadRequestException("File is required");
    }

    if (file.buffer.byteLength > env.MAX_UPLOAD_MB * 1024 * 1024) {
      throw new BadRequestException(
        `Ukuran file melebihi batas ${env.MAX_UPLOAD_MB} MB.`,
      );
    }

    const created = await this.documentService.createAndStore({
      sessionId,
      fileName: file.originalname,
      mimeType: file.mimetype,
      bytes: file.buffer,
    });

    void this.ingestDocumentInBackground({
      sessionId,
      documentId: created.document.id,
      documentName: created.document.originalName,
      mimeType: created.document.mimeType,
      absolutePath: created.absolutePath,
    });

    return created.document;
  }

  private async ingestDocumentInBackground(params: {
    sessionId: string;
    documentId: string;
    documentName: string;
    mimeType: string;
    absolutePath: string;
  }) {
    try {
      const ingestion = await this.knowledgeService.ingestDocument(params);

      await this.documentService.markReady({
        documentId: params.documentId,
        extractionMetadata: ingestion,
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Unknown ingestion error";
      await this.documentService.markFailed(params.documentId, reason);
    }
  }
}
