import mammoth from "mammoth";

import type { DocumentParser } from "../../domain/contracts.js";

export class DocxParser implements DocumentParser {
  supports(mimeType: string, fileName: string): boolean {
    return (
      mimeType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      fileName.toLowerCase().endsWith(".docx")
    );
  }

  async parse(filePath: string) {
    const result = await mammoth.extractRawText({ path: filePath });

    return {
      plainText: result.value,
    };
  }
}
