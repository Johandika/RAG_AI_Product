import OpenAI from "openai";

import type { ChatModelProvider, EmbeddingProvider } from "../../domain/contracts.js";
import type { ChatMemoryMessage, RetrievedChunk } from "../../domain/types.js";

export class OpenAICompatibleProvider implements EmbeddingProvider, ChatModelProvider {
  private client: OpenAI | null = null;
  private clientKey = "";

  constructor(private readonly getConfig: () => {
    baseURL: string;
    apiKey: string;
    llmModel: string;
    embeddingModel: string;
    embeddingDimensions: number;
  }) {}

  async embed(text: string) {
    const config = this.getConfig();
    const response = await this.getClient(config).embeddings.create({
      model: config.embeddingModel,
      input: text,
      dimensions: config.embeddingDimensions,
    });
    const embedding = response.data[0]?.embedding ?? [];

    if (embedding.length === 0) {
      throw new Error(`Embedding provider returned an empty embedding for model ${config.embeddingModel}`);
    }

    return {
      embedding,
      usage: {
        providerType: "embedding" as const,
        model: config.embeddingModel,
        inputTokens: response.usage?.prompt_tokens ?? 0,
        outputTokens: 0,
        totalTokens: response.usage?.total_tokens ?? response.usage?.prompt_tokens ?? 0,
      },
    };
  }

  async answer(
    question: string,
    contextChunks: RetrievedChunk[],
    memoryMessages: ChatMemoryMessage[] = [],
  ) {
    const config = this.getConfig();
    const context = contextChunks
      .map(
        (chunk, idx) =>
          `[Sumber ${idx + 1}] ${chunk.sourceLabel}\n${chunk.content}`,
      )
      .join("\n\n");
    const memory = memoryMessages.length > 0
      ? memoryMessages
          .map((message, idx) => {
            const speaker = message.role === "user" ? "User" : "AI";
            return `${idx + 1}. ${speaker}: ${message.content}`;
          })
          .join("\n")
      : "Tidak ada riwayat percakapan sebelumnya.";

    const completion = await this.getClient(config).chat.completions.create({
      model: config.llmModel,
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            "Anda adalah AI product sales assistant. Jawab berdasarkan konteks dokumen yang diberikan. Gunakan riwayat percakapan singkat hanya untuk memahami rujukan lanjutan seperti 'yang tadi', 'produk itu', atau preferensi user. Jangan jadikan riwayat sebagai sumber fakta produk jika bertentangan dengan dokumen. Jika konteks dokumen tidak cukup, jawab singkat bahwa informasi tidak ditemukan pada dokumen sesi ini. Jangan menambah asumsi di luar konteks. Gunakan bahasa yang sama dengan bahasa pertanyaan pengguna: jika pengguna bertanya dalam Bahasa Indonesia, jawab dalam Bahasa Indonesia; jika pengguna bertanya dalam English, answer in English. Format jawaban harus mudah dibaca: mulai dengan ringkasan 1-2 kalimat, lalu gunakan heading pendek dan bullet list seperlunya. Batasi bullet menjadi poin penting saja, hindari paragraf panjang, dan jangan menumpuk terlalu banyak informasi dalam satu kalimat. Gunakan Markdown sederhana saja: **bold**, daftar bernomor, dan bullet.",
        },
        {
          role: "user",
          content: `Riwayat percakapan singkat:\n${memory}\n\nPertanyaan terbaru:\n${question}\n\nKonteks dokumen:\n${context}`,
        },
      ],
    });

    return {
      answer:
        completion.choices[0]?.message?.content?.trim() ??
        "Informasi tidak ditemukan pada dokumen sesi ini.",
      usage: {
        providerType: "chat" as const,
        model: config.llmModel,
        inputTokens: completion.usage?.prompt_tokens ?? 0,
        outputTokens: completion.usage?.completion_tokens ?? 0,
        totalTokens:
          completion.usage?.total_tokens ??
          (completion.usage?.prompt_tokens ?? 0) + (completion.usage?.completion_tokens ?? 0),
      },
    };
  }

  private getClient(config: { baseURL: string; apiKey: string }) {
    const nextClientKey = `${config.baseURL}::${config.apiKey}`;

    if (!this.client || this.clientKey !== nextClientKey) {
      this.client = new OpenAI({
        apiKey: config.apiKey,
        baseURL: config.baseURL,
      });
      this.clientKey = nextClientKey;
    }

    return this.client;
  }
}
