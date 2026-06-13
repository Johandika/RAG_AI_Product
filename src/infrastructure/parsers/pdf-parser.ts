import { readFile } from "node:fs/promises";
import { createCanvas, DOMMatrix, ImageData, Path2D } from "@napi-rs/canvas";
import pdf from "pdf-parse";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

import type { DocumentParser, OcrProvider } from "../../domain/contracts.js";
import { env } from "../../config/env.js";

const MIN_TEXT_LAYER_CHARS = 300;

const canvasGlobals = globalThis as Record<string, unknown>;
canvasGlobals.DOMMatrix ??= DOMMatrix;
canvasGlobals.ImageData ??= ImageData;
canvasGlobals.Path2D ??= Path2D;

export class PdfParser implements DocumentParser {
  constructor(
    private readonly ocrProvider: OcrProvider | null = null,
  ) {}

  supports(mimeType: string, fileName: string): boolean {
    return mimeType === "application/pdf" || fileName.toLowerCase().endsWith(".pdf");
  }

  async parse(filePath: string, documentName = "dokumen PDF") {
    const buffer = await readFile(filePath);
    const parsed = await pdf(buffer);
    const plainText = parsed.text.trim();
    const normalizedLength = plainText.replace(/\s+/g, " ").trim().length;

    if (normalizedLength >= MIN_TEXT_LAYER_CHARS) {
      return {
        plainText,
        pageCount: parsed.numpages,
        extractionMethod: "text-layer" as const,
      };
    }

    if (!env.OCR_ENABLED || !this.ocrProvider) {
      throw new Error(
        "PDF ini hanya memiliki text layer yang sangat minim. Aktifkan OCR/vision extraction agar isi brosur atau gambar di dalam PDF bisa dibaca.",
      );
    }

    const images = await this.renderPagesToImages(buffer, parsed.numpages);
    const ocrText = await this.ocrProvider.extractTextFromImages({
      documentName,
      images,
    });

    if (ocrText.replace(/\s+/g, " ").trim().length < MIN_TEXT_LAYER_CHARS) {
      throw new Error(
        "OCR/vision extraction belum berhasil membaca konten yang cukup dari PDF ini.",
      );
    }

    return {
      plainText: ocrText,
      pageCount: parsed.numpages,
      extractionMethod: "vision-ocr" as const,
    };
  }

  private async renderPagesToImages(buffer: Buffer, pageCount: number) {
    const loadingTask = pdfjs.getDocument({
      data: new Uint8Array(buffer),
      disableFontFace: true,
      useWorkerFetch: false,
    });
    const document = await loadingTask.promise;

    try {
      const pagesToRender = Math.min(pageCount, env.OCR_MAX_PAGES);
      const images: Array<{
        pageNumber: number;
        mimeType: "image/png";
        base64: string;
      }> = [];

      for (let pageNumber = 1; pageNumber <= pagesToRender; pageNumber += 1) {
        const page = await document.getPage(pageNumber);
        const viewport = page.getViewport({ scale: env.OCR_RENDER_SCALE });
        const canvas = createCanvas(
          Math.ceil(viewport.width),
          Math.ceil(viewport.height),
        );
        const canvasContext = canvas.getContext("2d");

        await page.render({
          canvas: canvas as never,
          canvasContext: canvasContext as never,
          viewport,
        }).promise;

        const png = await canvas.encode("png");
        images.push({
          pageNumber,
          mimeType: "image/png",
          base64: Buffer.from(png).toString("base64"),
        });
      }

      return images;
    } finally {
      await loadingTask.destroy();
    }
  }
}
