import { Body, Controller, Inject, Param, ParseUUIDPipe, Post } from "@nestjs/common";

import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe.js";
import { chatSchema, type ChatInput } from "../session/session.schemas.js";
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
    return this.chatOrchestratorService.answer(sessionId, body.question);
  }
}
