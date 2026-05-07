import OpenAI from "openai";

import type { ChatModelProvider, EmbeddingProvider } from "../../domain/contracts.js";
import type { RetrievedChunk } from "../../domain/types.js";

export class OpenAICompatibleProvider implements EmbeddingProvider, ChatModelProvider {
  private readonly client: OpenAI;

  constructor(private readonly config: {
    baseURL: string;
    apiKey: string;
    llmModel: string;
    embeddingModel: string;
  }) {
    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseURL,
    });
  }

  async embed(text: string) {
    const response = await this.client.embeddings.create({
      model: this.config.embeddingModel,
      input: text,
    });

    return {
      embedding: response.data[0]?.embedding ?? [],
      usage: {
        providerType: "embedding" as const,
        model: this.config.embeddingModel,
        inputTokens: response.usage?.prompt_tokens ?? 0,
        outputTokens: 0,
        totalTokens: response.usage?.total_tokens ?? response.usage?.prompt_tokens ?? 0,
      },
    };
  }

  async answer(question: string, contextChunks: RetrievedChunk[]) {
    const context = contextChunks
      .map(
        (chunk, idx) =>
          `[Sumber ${idx + 1}] ${chunk.sourceLabel}\n${chunk.content}`,
      )
      .join("\n\n");

    const completion = await this.client.chat.completions.create({
      model: this.config.llmModel,
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            "Anda adalah AI product sales assistant. Jawab hanya dari konteks dokumen yang diberikan. Jika konteks tidak cukup, jawab singkat bahwa informasi tidak ditemukan pada dokumen sesi ini. Jangan menambah asumsi di luar konteks. Gunakan bahasa yang sama dengan bahasa pertanyaan pengguna: jika pengguna bertanya dalam Bahasa Indonesia, jawab dalam Bahasa Indonesia; jika pengguna bertanya dalam English, answer in English. Anda boleh mempertahankan bahasa asli hanya saat mengutip teks atau istilah langsung dari dokumen.",
        },
        {
          role: "user",
          content: `Pertanyaan:\n${question}\n\nKonteks:\n${context}`,
        },
      ],
    });

    return {
      answer:
        completion.choices[0]?.message?.content?.trim() ??
        "Informasi tidak ditemukan pada dokumen sesi ini.",
      usage: {
        providerType: "chat" as const,
        model: this.config.llmModel,
        inputTokens: completion.usage?.prompt_tokens ?? 0,
        outputTokens: completion.usage?.completion_tokens ?? 0,
        totalTokens:
          completion.usage?.total_tokens ??
          (completion.usage?.prompt_tokens ?? 0) + (completion.usage?.completion_tokens ?? 0),
      },
    };
  }
}
