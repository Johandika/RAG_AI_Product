export type ChatCitation = {
  documentId: string;
  documentName: string;
  sourceLabel: string;
  chunkIndex: number;
  pageNumber: number | null;
  content: string;
  score: number;
};

export type RetrievedChunk = {
  id: string;
  documentId: string;
  documentName: string;
  sourceLabel: string;
  chunkIndex: number;
  pageNumber: number | null;
  content: string;
  score: number;
};

export type AnswerResult = {
  answer: string;
  citations: ChatCitation[];
  outOfContext: boolean;
};

export type TokenUsageMetrics = {
  providerType: "chat" | "embedding";
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
};

export type EmbeddingResult = {
  embedding: number[];
  usage: TokenUsageMetrics;
};

export type ChatCompletionResult = {
  answer: string;
  usage: TokenUsageMetrics;
};

export type ChatMemoryMessage = {
  role: "user" | "assistant";
  content: string;
};

export type ExtractedDocument = {
  plainText: string;
  pageCount?: number;
  extractionMethod?: "text-layer" | "vision-ocr";
};

export type ChunkRecord = {
  chunkIndex: number;
  content: string;
  sourceLabel: string;
  pageNumber: number | null;
};
