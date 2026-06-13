import OpenAI from "openai";

import type { OcrProvider } from "../../domain/contracts.js";

export class OpenAIVisionOcrProvider implements OcrProvider {
  private client: OpenAI | null = null;
  private clientKey = "";

  constructor(
    private readonly getConfig: () => {
      baseURL: string;
      apiKey: string;
      model: string;
    },
  ) {}

  async extractTextFromImages(params: {
    documentName: string;
    images: Array<{
      pageNumber: number;
      mimeType: "image/png" | "image/jpeg";
      base64: string;
    }>;
  }): Promise<string> {
    const config = this.getConfig();
    const completion = await this.getClient(config).chat.completions.create({
      model: config.model,
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            "Anda adalah OCR engine untuk dokumen bisnis. Ekstrak semua teks yang terlihat dari gambar halaman dokumen. Jangan meringkas, jangan menambah asumsi, dan jangan menjawab seperti chatbot. Pertahankan urutan baca, heading, spesifikasi, angka, kontak, alamat, nama produk, merek, dan tabel dalam format Markdown sederhana. Jika ada layout brosur, kelompokkan teks berdasarkan section yang terlihat.",
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Ekstrak teks lengkap dari dokumen "${params.documentName}". Tulis hasil OCR saja.`,
            },
            ...params.images.flatMap((image) => [
              {
                type: "text" as const,
                text: `Halaman ${image.pageNumber}`,
              },
              {
                type: "image_url" as const,
                image_url: {
                  url: `data:${image.mimeType};base64,${image.base64}`,
                },
              },
            ]),
          ],
        },
      ],
    });

    return completion.choices[0]?.message?.content?.trim() ?? "";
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
