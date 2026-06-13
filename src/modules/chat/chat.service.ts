import { Inject, Injectable } from "@nestjs/common";

import { CHAT_MODEL_PROVIDER, EMBEDDING_PROVIDER, VECTOR_STORE } from "../../common/tokens.js";
import type { ChatModelProvider, EmbeddingProvider, VectorStore } from "../../domain/contracts.js";
import type { AnswerResult, ChatMemoryMessage, RetrievedChunk } from "../../domain/types.js";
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

  async answerInSession(
    sessionId: string,
    question: string,
    memoryMessages: ChatMemoryMessage[] = [],
    options: { documentIds?: string[] } = {},
  ): Promise<AnswerResult> {
    const trimmedMemory = trimMemoryMessages(memoryMessages, env.MEMORY_MAX_CHARS);
    const promptMemory = env.CAVEMAN_MEMORY_ENABLED
      ? compressMemoryCaveman(trimmedMemory, env.CAVEMAN_MAX_CHARS_PER_MESSAGE)
      : trimmedMemory;
    const isInventoryQuestion = isExhaustiveInventoryQuestion(question);

    if (isInventoryQuestion) {
      return this.answerInventoryQuestion(sessionId, question, promptMemory, options);
    }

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
      documentIds: options.documentIds,
    });

    const strictMatches = chunks.filter((chunk) => chunk.score >= env.RAG_MIN_SCORE);
    const relaxedContextFloor = Math.max(env.RAG_MIN_SCORE * 0.5, 0.08);
    const filtered = [...strictMatches];

    for (const chunk of chunks) {
      if (filtered.length >= Math.min(env.RAG_TOP_K, 4)) {
        break;
      }

      if (
        chunk.score >= relaxedContextFloor &&
        !filtered.some((match) => match.id === chunk.id)
      ) {
        filtered.push(chunk);
      }
    }

    if (filtered.length === 0) {
      return {
        answer: "Informasi tidak ditemukan pada dokumen sesi ini.",
        citations: [],
        outOfContext: true,
      };
    }

    const promptChunks = env.RTK_ENABLED
      ? applyRelevantTokenKeeper(filtered, question, {
          maxCharsPerChunk: env.RTK_MAX_CHARS_PER_CHUNK,
          minCharsPerChunk: env.RTK_MIN_CHARS_PER_CHUNK,
          maxSegmentsPerChunk: env.RTK_MAX_SEGMENTS_PER_CHUNK,
        })
      : filtered;

    const answer = await this.llm.answer(question, promptChunks, promptMemory);
    await this.usageService.logUsage({
      sessionId,
      operation: "chat_answer",
      usage: answer.usage,
      metadata: {
        retrievedChunkCount: filtered.length,
        promptChunkCount: promptChunks.length,
        memoryMessageCount: promptMemory.length,
        memoryMaxChars: env.MEMORY_MAX_CHARS,
        rtkEnabled: env.RTK_ENABLED,
        cavemanMemoryEnabled: env.CAVEMAN_MEMORY_ENABLED,
        scopedDocumentIds: options.documentIds ?? [],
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

  private async answerInventoryQuestion(
    sessionId: string,
    question: string,
    memoryMessages: ChatMemoryMessage[],
    options: { documentIds?: string[] } = {},
  ): Promise<AnswerResult> {
    const allChunks = await this.vectorStore.listSessionChunks({
      sessionId,
      documentIds: options.documentIds,
    });
    const promptChunks = buildInventoryContextChunks(allChunks, question);

    if (promptChunks.length === 0) {
      return {
        answer:
          "Saya belum menemukan kandidat endpoint, API, topik, URL, method, atau operasi yang jelas di dokumen sesi ini.",
        citations: [],
        outOfContext: true,
      };
    }

    const inventoryQuestion = [
      question,
      "",
      "Instruksi khusus:",
      "- Jawab sebagai inventaris lengkap berdasarkan seluruh kandidat dari semua dokumen.",
      "- Jangan hanya memberi contoh.",
      "- Kelompokkan berdasarkan dokumen/protokol jika sumbernya berbeda.",
      "- Untuk setiap item, tulis nama endpoint/API/topik/method dan fungsi singkatnya.",
      "- Jika ada item yang hanya berupa operasi/fungsi tanpa URL eksplisit, tetap cantumkan sebagai operasi API.",
    ].join("\n");

    const answer = await this.llm.answer(inventoryQuestion, promptChunks, memoryMessages);
    await this.usageService.logUsage({
      sessionId,
      operation: "chat_answer_inventory",
      usage: answer.usage,
      metadata: {
        scannedChunkCount: allChunks.length,
        promptChunkCount: promptChunks.length,
        memoryMessageCount: memoryMessages.length,
        scopedDocumentIds: options.documentIds ?? [],
      },
    });

    return {
      answer: answer.answer,
      citations: promptChunks.map((chunk) => ({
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

function isExhaustiveInventoryQuestion(question: string) {
  const normalized = question.toLowerCase();
  const asksAll = /\b(semua|seluruh|all|complete|lengkap|daftar|list)\b/.test(normalized);
  const asksInventory = /\b(endpoint|api|apis|url|uri|route|method|mqtt|topic|webhook|wsdl|soap|rest)\b/.test(normalized);

  return asksAll && asksInventory;
}

function buildInventoryContextChunks(chunks: RetrievedChunk[], question: string): RetrievedChunk[] {
  const questionKeywords = extractKeywords(question);
  const candidates = chunks
    .map((chunk) => ({
      chunk,
      snippets: extractInventorySnippets(chunk.content, questionKeywords),
    }))
    .filter((item) => item.snippets.length > 0);

  if (candidates.length === 0) {
    return [];
  }

  return candidates.slice(0, 80).map(({ chunk, snippets }) => ({
    ...chunk,
    content: [
      `[Inventaris kandidat dari ${chunk.documentName}, chunk ${chunk.chunkIndex}]`,
      ...snippets.slice(0, 18),
    ].join("\n"),
  }));
}

function extractInventorySnippets(content: string, questionKeywords: string[]) {
  const normalized = content.replace(/\s+/g, " ").trim();
  const snippets = new Set<string>();
  const patterns = [
    /https?:\/\/[^\s),;]+/gi,
    /mqtt:\/\/[^\s),;]+/gi,
    /\b(?:GET|POST|PUT|PATCH|DELETE)\s+\/?[A-Za-z0-9_./:{}?=&%-]+/g,
    /\b[A-Za-z0-9_.-]+\.(?:wsdl|xsd)\b/g,
    /\{[A-Za-z0-9_/-]+\}\/[A-Za-z0-9_/-]+/g,
  ];

  for (const pattern of patterns) {
    for (const match of normalized.matchAll(pattern)) {
      snippets.add(extractWindow(normalized, match.index ?? 0, match[0].length));
    }
  }

  const inventoryWords = [
    "endpoint",
    "api",
    "rest",
    "soap",
    "wsdl",
    "webhook",
    "mqtt",
    "topic",
    "method",
    "request",
    "response",
    "terminal",
    "device",
    "session",
    "network",
    ...questionKeywords,
  ];
  const sentenceSegments = splitIntoSegments(normalized);

  for (const segment of sentenceSegments) {
    const lowered = segment.toLowerCase();
    const hasInventoryWord = inventoryWords.some((word) => lowered.includes(word));
    const hasOperationName = /\b[A-Z][A-Za-z0-9]{2,}(?:API|Details|Terminal|Session|Network|Registration|Config|Audit|Echo|Device)[A-Za-z0-9]*\b/.test(segment);

    if (hasInventoryWord || hasOperationName) {
      snippets.add(segment.length > 420 ? `${segment.slice(0, 420).trim()}...` : segment);
    }
  }

  return Array.from(snippets).slice(0, 24);
}

function extractWindow(text: string, index: number, length: number) {
  const start = Math.max(0, index - 180);
  const end = Math.min(text.length, index + length + 260);
  const prefix = start > 0 ? "..." : "";
  const suffix = end < text.length ? "..." : "";
  return `${prefix}${text.slice(start, end).trim()}${suffix}`;
}

function applyRelevantTokenKeeper(
  chunks: RetrievedChunk[],
  question: string,
  options: {
    maxCharsPerChunk: number;
    minCharsPerChunk: number;
    maxSegmentsPerChunk: number;
  },
): RetrievedChunk[] {
  const keywords = extractKeywords(question);

  return chunks.map((chunk) => {
    const content = chunk.content.replace(/\s+/g, " ").trim();
    if (content.length <= options.maxCharsPerChunk) {
      return chunk;
    }

    const segments = splitIntoSegments(content);
    const selected = segments
      .map((segment, index) => ({
        index,
        segment,
        score: scoreSegment(segment, keywords),
      }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .slice(0, options.maxSegmentsPerChunk)
      .sort((a, b) => a.index - b.index)
      .map((item) => item.segment);

    let reduced = selected.join(" ... ").trim();

    if (reduced.length < options.minCharsPerChunk) {
      reduced = content.slice(0, options.minCharsPerChunk).trim();
    }

    if (reduced.length > options.maxCharsPerChunk) {
      reduced = `${reduced.slice(0, options.maxCharsPerChunk).trim()}...`;
    }

    return {
      ...chunk,
      content: `[RTK ringkas dari chunk asli]\n${reduced}`,
    };
  });
}

function compressMemoryCaveman(
  messages: ChatMemoryMessage[],
  maxCharsPerMessage: number,
): ChatMemoryMessage[] {
  return messages.map((message) => {
    const compact = message.content
      .replace(/```[\s\S]*?```/g, " kode ")
      .replace(/\b(saya|aku|kami|kita|tolong|mohon|dong|ya|nih|itu|ini|yang|dan|atau|untuk|dengan|dari|ke|di|pada|adalah|the|a|an|please|kindly|can|could|would)\b/gi, " ")
      .replace(/[^\p{L}\p{N}\s.,:/+-]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();

    const content = compact || message.content.replace(/\s+/g, " ").trim();

    return {
      role: message.role,
      content:
        content.length > maxCharsPerMessage
          ? `${content.slice(0, maxCharsPerMessage).trim()}...`
          : content,
    };
  });
}

function splitIntoSegments(content: string): string[] {
  const sentenceSegments = content
    .split(/(?<=[.!?])\s+|(?<=;)\s+|(?<=:)\s+|(?=\b[A-Z][A-Za-z0-9 /+-]{2,}:)/g)
    .map((segment) => segment.trim())
    .filter(Boolean);

  if (sentenceSegments.length > 1) {
    return sentenceSegments;
  }

  const segments = [];
  for (let start = 0; start < content.length; start += 220) {
    segments.push(content.slice(start, start + 280).trim());
  }
  return segments.filter(Boolean);
}

function scoreSegment(segment: string, keywords: string[]): number {
  const normalized = segment.toLowerCase();
  return keywords.reduce((score, keyword) => {
    const occurrences = normalized.split(keyword).length - 1;
    return score + occurrences * Math.max(keyword.length, 3);
  }, 0);
}

function extractKeywords(text: string): string[] {
  const stopWords = new Set([
    "apa",
    "siapa",
    "yang",
    "dan",
    "atau",
    "ini",
    "itu",
    "dari",
    "untuk",
    "dengan",
    "pada",
    "dalam",
    "tentang",
    "jelaskan",
    "file",
    "dokumen",
    "the",
    "and",
    "or",
    "what",
    "which",
    "from",
    "with",
    "about",
    "document",
  ]);

  return Array.from(
    new Set(
      text
        .toLowerCase()
        .match(/[\p{L}\p{N}]{3,}/gu)
        ?.filter((word) => !stopWords.has(word)) ?? [],
    ),
  );
}

function trimMemoryMessages(
  messages: ChatMemoryMessage[],
  maxChars: number,
): ChatMemoryMessage[] {
  const trimmed: ChatMemoryMessage[] = [];
  let usedChars = 0;

  for (const message of [...messages].reverse()) {
    const content = message.content.replace(/\s+/g, " ").trim();
    if (!content) {
      continue;
    }

    const remaining = maxChars - usedChars;
    if (remaining <= 0) {
      break;
    }

    const nextContent =
      content.length > remaining ? `${content.slice(0, remaining).trim()}...` : content;

    trimmed.unshift({
      role: message.role,
      content: nextContent,
    });
    usedChars += nextContent.length;
  }

  return trimmed;
}
