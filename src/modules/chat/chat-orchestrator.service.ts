import { Inject, Injectable, NotFoundException } from "@nestjs/common";

import { SessionService } from "../session/session.service.js";
import type { ListChatMessagesQuery } from "../session/session.schemas.js";
import { env } from "../../config/env.js";
import { ChatService } from "./chat.service.js";

@Injectable()
export class ChatOrchestratorService {
  constructor(
    @Inject(SessionService) private readonly sessionService: SessionService,
    @Inject(ChatService) private readonly chatService: ChatService,
  ) {}

  async answer(
    sessionId: string,
    question: string,
    options: { documentIds?: string[] } = {},
  ) {
    const session = await this.sessionService.getById(sessionId);
    if (!session) {
      throw new NotFoundException("Session not found");
    }

    const memoryMessages = await this.sessionService.listRecentChatMessages(
      sessionId,
      env.MEMORY_RECENT_MESSAGES,
    );

    await this.sessionService.addChatMessage({
      sessionId,
      role: "user",
      content: question,
    });

    const answer = await this.chatService.answerInSession(
      sessionId,
      question,
      memoryMessages,
      options,
    );

    await this.sessionService.addChatMessage({
      sessionId,
      role: "assistant",
      content: answer.answer,
      citations: answer.citations as Array<Record<string, unknown>>,
      outOfContext: answer.outOfContext,
    });

    return answer;
  }

  async listMessages(sessionId: string, query: ListChatMessagesQuery) {
    const session = await this.sessionService.getById(sessionId);
    if (!session) {
      throw new NotFoundException("Session not found");
    }

    return this.sessionService.listChatMessages(sessionId, query);
  }

  async deleteMessages(sessionId: string) {
    const session = await this.sessionService.getById(sessionId);
    if (!session) {
      throw new NotFoundException("Session not found");
    }

    return this.sessionService.deleteChatMessages(sessionId);
  }
}
