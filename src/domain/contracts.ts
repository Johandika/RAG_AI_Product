import type {
  ChatCompletionResult,
  ChunkRecord,
  EmbeddingResult,
  ExtractedDocument,
  RetrievedChunk,
} from "./types.js";

export interface DocumentParser {
  supports(mimeType: string, fileName: string): boolean;
  parse(filePath: string): Promise<ExtractedDocument>;
}

export interface EmbeddingProvider {
  embed(text: string): Promise<EmbeddingResult>;
}

export interface ChatModelProvider {
  answer(question: string, contextChunks: RetrievedChunk[]): Promise<ChatCompletionResult>;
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
  }): Promise<RetrievedChunk[]>;
}
