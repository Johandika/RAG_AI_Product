import { readFile } from "node:fs/promises";
import * as XLSX from "xlsx";

import type { DocumentParser } from "../../domain/contracts.js";

export class ExcelParser implements DocumentParser {
  supports(mimeType: string, fileName: string): boolean {
    const normalizedName = fileName.toLowerCase();

    return (
      mimeType === "application/vnd.ms-excel" ||
      mimeType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      normalizedName.endsWith(".xls") ||
      normalizedName.endsWith(".xlsx")
    );
  }

  async parse(filePath: string) {
    const buffer = await readFile(filePath);
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const rows: string[] = [];

    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      if (!sheet) continue;

      const csv = XLSX.utils.sheet_to_csv(sheet).trim();
      if (csv) {
        rows.push(`Sheet: ${sheetName}\n${csv}`);
      }
    }

    return {
      plainText: rows.join("\n\n"),
      pageCount: workbook.SheetNames.length,
    };
  }
}
