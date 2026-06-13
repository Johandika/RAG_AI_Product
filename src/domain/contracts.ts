import type {
  ChatCompletionResult,
  ChatMemoryMessage,
  ChunkRecord,
  EmbeddingResult,
  ExtractedDocument,
  RetrievedChunk,
} from "./types.js";

export interface DocumentParser {
  supports(mimeType: string, fileName: string): boolean;
  parse(filePath: string, documentName?: string): Promise<ExtractedDocument>;
}

export interface OcrProvider {
  extractTextFromImages(params: {
    documentName: string;
    images: Array<{
      pageNumber: number;
      mimeType: "image/png" | "image/jpeg";
      base64: string;
    }>;
  }): Promise<string>;
}

export interface EmbeddingProvider {
  embed(text: string): Promise<EmbeddingResult>;
}

export interface ChatModelProvider {
  answer(
    question: string,
    contextChunks: RetrievedChunk[],
    memoryMessages?: ChatMemoryMessage[],
  ): Promise<ChatCompletionResult>;
}

export interface Chunker {
  split(text: string, sourceLabel: string): ChunkRecord[];
}

export interface VectorStore {
  replaceDocumentChunks(input: {
    sessionId: string;
    documentId: string;
    documentName: string;
    chunks: Array<ChunkRecord & { embedding: number[] }>;
  }): Promise<void>;
  searchRelevantChunks(input: {
    sessionId: string;
    embedding: number[];
    topK: number;
    documentIds?: string[];
  }): Promise<RetrievedChunk[]>;
  listSessionChunks(input: {
    sessionId: string;
    documentIds?: string[];
  }): Promise<RetrievedChunk[]>;
}
