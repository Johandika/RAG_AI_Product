import { readFile } from "node:fs/promises";
import pdf from "pdf-parse";

import type { DocumentParser } from "../../domain/contracts.js";

export class PdfParser implements DocumentParser {
  supports(mimeType: string, fileName: string): boolean {
    return mimeType === "application/pdf" || fileName.toLowerCase().endsWith(".pdf");
  }

  async parse(filePath: string) {
    const buffer = await readFile(filePath);
    const parsed = await pdf(buffer);

    return {
      plainText: parsed.text,
      pageCount: parsed.numpages,
    };
  }
}
