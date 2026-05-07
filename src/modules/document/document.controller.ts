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
  Body,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { AnyFilesInterceptor } from "@nestjs/platform-express";

import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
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
  @UseInterceptors(AnyFilesInterceptor())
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

    const created = await this.documentService.createAndStore({
      sessionId,
      fileName: file.originalname,
      mimeType: file.mimetype,
      bytes: file.buffer,
    });

    try {
      const ingestion = await this.knowledgeService.ingestDocument({
        sessionId,
        documentId: created.document.id,
        documentName: created.document.originalName,
        mimeType: created.document.mimeType,
        absolutePath: created.absolutePath,
      });

      return this.documentService.markReady({
        documentId: created.document.id,
        extractionMetadata: ingestion,
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Unknown ingestion error";
      await this.documentService.markFailed(created.document.id, reason);
      throw new BadRequestException(reason);
    }
  }
}
