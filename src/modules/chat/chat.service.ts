import { Inject, Injectable } from "@nestjs/common";

import { CHAT_MODEL_PROVIDER, EMBEDDING_PROVIDER, VECTOR_STORE } from "../../common/tokens.js";
import type { ChatModelProvider, EmbeddingProvider, VectorStore } from "../../domain/contracts.js";
import type { AnswerResult } from "../../domain/types.js";
import { env } from "../../config/env.js";
import { UsageService } from "../usage/usage.service.js";

@Injectable()
export class ChatService {
  constructor(
    @Inject(EMBEDDING_PROVIDER) private readonly embeddings: EmbeddingProvider,
    @Inject(VECTOR_STORE) private readonly vectorStore: VectorStore,
    @Inject(CHAT_MODEL_PROVIDER) private readonly llm: ChatModelProvider,
    @Inject(UsageService) private readonly usageService: UsageService,
  ) {}

  async answerInSession(sessionId: string, question: string): Promise<AnswerResult> {
    const questionEmbedding = await this.embeddings.embed(question);
    await this.usageService.logUsage({
      sessionId,
      operation: "question_embedding",
      usage: questionEmbedding.usage,
      metadata: {
        questionLength: question.length,
      },
    });

    const chunks = await this.vectorStore.searchRelevantChunks({
      sessionId,
      embedding: questionEmbedding.embedding,
      topK: env.RAG_TOP_K,
    });

    const filtered = chunks.filter((chunk) => chunk.score >= env.RAG_MIN_SCORE);
    if (filtered.length === 0) {
      return {
        answer: "Informasi tidak ditemukan pada dokumen sesi ini.",
        citations: [],
        outOfContext: true,
      };
    }

    const answer = await this.llm.answer(question, filtered);
    await this.usageService.logUsage({
      sessionId,
      operation: "chat_answer",
      usage: answer.usage,
      metadata: {
        retrievedChunkCount: filtered.length,
      },
    });

    return {
      answer: answer.answer,
      citations: filtered.map((chunk) => ({
        documentId: chunk.documentId,
        documentName: chunk.documentName,
        sourceLabel: chunk.sourceLabel,
        chunkIndex: chunk.chunkIndex,
        pageNumber: chunk.pageNumber,
        content: chunk.content,
        score: chunk.score,
      })),
      outOfContext: false,
    };
  }
}
