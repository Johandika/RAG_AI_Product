import { Inject, Injectable } from "@nestjs/common";

import { CHUNKER, DOCUMENT_PARSERS, EMBEDDING_PROVIDER, VECTOR_STORE } from "../../common/tokens.js";
import type { Chunker, DocumentParser, EmbeddingProvider, VectorStore } from "../../domain/contracts.js";
import { UsageService } from "../usage/usage.service.js";

@Injectable()
export class KnowledgeService {
  constructor(
    @Inject(DOCUMENT_PARSERS) private readonly parsers: DocumentParser[],
    @Inject(CHUNKER) private readonly chunker: Chunker,
    @Inject(EMBEDDING_PROVIDER) private readonly embeddings: EmbeddingProvider,
    @Inject(VECTOR_STORE) private readonly vectorStore: VectorStore,
    @Inject(UsageService) private readonly usageService: UsageService,
  ) {}

  async ingestDocument(params: {
    sessionId: string;
    documentId: string;
    documentName: string;
    mimeType: string;
    absolutePath: string;
  }) {
    const parser = this.parsers.find((candidate) =>
      candidate.supports(params.mimeType, params.documentName),
    );

    if (!parser) {
      throw new Error(`Unsupported file type: ${params.mimeType}`);
    }

    const extracted = await parser.parse(params.absolutePath, params.documentName);
    const chunks = this.chunker.split(extracted.plainText, params.documentName);

    const chunksWithEmbeddings = [];
    let totalInputTokens = 0;
    let totalOutputTokens = 0;
    let totalTokens = 0;
    let embeddingModel = "";

    for (const chunk of chunks) {
      const embeddingResult = await this.embeddings.embed(chunk.content);
      totalInputTokens += embeddingResult.usage.inputTokens;
      totalOutputTokens += embeddingResult.usage.outputTokens;
      totalTokens += embeddingResult.usage.totalTokens;
      embeddingModel = embeddingResult.usage.model;

      chunksWithEmbeddings.push({
        ...chunk,
        embedding: embeddingResult.embedding,
      });
    }

    await this.vectorStore.replaceDocumentChunks({
      sessionId: params.sessionId,
      documentId: params.documentId,
      documentName: params.documentName,
      chunks: chunksWithEmbeddings,
    });

    if (chunksWithEmbeddings.length > 0) {
      await this.usageService.logUsage({
        sessionId: params.sessionId,
        documentId: params.documentId,
        operation: "document_ingestion_embedding",
        usage: {
          providerType: "embedding",
          model: embeddingModel,
          inputTokens: totalInputTokens,
          outputTokens: totalOutputTokens,
          totalTokens,
        },
        metadata: {
          documentName: params.documentName,
          chunkCount: chunksWithEmbeddings.length,
          extractionMethod: extracted.extractionMethod ?? "text-layer",
        },
      });
    }

    return {
      chunkCount: chunksWithEmbeddings.length,
      pageCount: extracted.pageCount ?? null,
      extractionMethod: extracted.extractionMethod ?? "text-layer",
    };
  }
}
