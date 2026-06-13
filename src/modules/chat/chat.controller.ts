import { Body, Controller, Delete, Get, Inject, Param, ParseUUIDPipe, Post, Query } from "@nestjs/common";

import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import { chatSchema, listChatMessagesQuerySchema, type ChatInput, type ListChatMessagesQuery } from "../session/session.schemas.js";
import { ChatOrchestratorService } from "./chat-orchestrator.service.js";

@Controller("api/sessions/:sessionId/chat")
export class ChatController {
  constructor(
    @Inject(ChatOrchestratorService)
    private readonly chatOrchestratorService: ChatOrchestratorService,
  ) {}

  @Post()
  create(
    @Param("sessionId", new ParseUUIDPipe()) sessionId: string,
    @Body(new ZodValidationPipe(chatSchema))
    body: ChatInput,
  ) {
    return this.chatOrchestratorService.answer(sessionId, body.question, {
      documentIds: body.documentIds,
    });
  }

  @Get("messages")
  listMessages(
    @Param("sessionId", new ParseUUIDPipe()) sessionId: string,
    @Query(new ZodValidationPipe(listChatMessagesQuerySchema))
    query: ListChatMessagesQuery,
  ) {
    return this.chatOrchestratorService.listMessages(sessionId, query);
  }

  @Delete("messages")
  deleteMessages(
    @Param("sessionId", new ParseUUIDPipe()) sessionId: string,
  ) {
    return this.chatOrchestratorService.deleteMessages(sessionId);
  }
}
