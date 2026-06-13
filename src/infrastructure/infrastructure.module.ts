import { Module } from "@nestjs/common";
import path from "node:path";

import { CHUNKER, CHAT_MODEL_PROVIDER, DOCUMENT_PARSERS, EMBEDDING_PROVIDER, VECTOR_STORE } from "../common/tokens.js";
import { env } from "../config/env.js";
import { LocalFileStorage } from "./files/local-file-storage.js";
import { DocxParser } from "./parsers/docx-parser.js";
import { ExcelParser } from "./parsers/excel-parser.js";
import { PdfParser } from "./parsers/pdf-parser.js";
import { OpenAICompatibleProvider } from "./providers/openai-compatible-provider.js";
import { OpenAIVisionOcrProvider } from "./providers/openai-vision-ocr-provider.js";
import { FixedWindowChunker } from "./rag/fixed-window-chunker.js";
import { PgVectorStore } from "./vector/pg-vector-store.js";

const llmProvider = new OpenAICompatibleProvider(() => ({
  baseURL: env.LLM_BASE_URL,
  apiKey: env.LLM_API_KEY,
  llmModel: env.LLM_MODEL,
  embeddingModel: env.EMBEDDING_MODEL,
  embeddingDimensions: env.EMBEDDING_DIMENSIONS,
}));

const ocrProvider = new OpenAIVisionOcrProvider(() => ({
  baseURL: env.OCR_BASE_URL!,
  apiKey: env.OCR_API_KEY!,
  model: env.OCR_MODEL!,
}));

@Module({
  providers: [
    {
      provide: LocalFileStorage,
      useFactory: () => new LocalFileStorage(path.resolve(env.STORAGE_ROOT)),
    },
    {
      provide: CHUNKER,
      useFactory: () => new FixedWindowChunker(),
    },
    {
      provide: EMBEDDING_PROVIDER,
      useValue: llmProvider,
    },
    {
      provide: CHAT_MODEL_PROVIDER,
      useValue: llmProvider,
    },
    {
      provide: VECTOR_STORE,
      useFactory: () => new PgVectorStore(),
    },
    {
      provide: DOCUMENT_PARSERS,
      useFactory: () => [
        new PdfParser(ocrProvider),
        new DocxParser(),
        new ExcelParser(),
      ],
    },
  ],
  exports: [
    LocalFileStorage,
    CHUNKER,
    EMBEDDING_PROVIDER,
    CHAT_MODEL_PROVIDER,
    VECTOR_STORE,
    DOCUMENT_PARSERS,
  ],
})
export class InfrastructureModule {}
