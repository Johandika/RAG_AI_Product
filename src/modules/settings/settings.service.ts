import { Injectable } from "@nestjs/common";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { reloadEnv } from "../../config/env.js";

type SettingType = "boolean" | "number" | "password" | "select" | "text";

type SettingDefinition = {
  key: string;
  label: string;
  description: string;
  group: string;
  type: SettingType;
  options?: string[];
  secret?: boolean;
  defaultValue?: string;
};

const settingDefinitions: SettingDefinition[] = [
  {
    key: "LLM_BASE_URL",
    label: "LLM base URL",
    description: "Endpoint OpenAI-compatible untuk chat dan embedding.",
    group: "LLM & Embedding",
    type: "text",
    defaultValue: "https://openrouter.ai/api/v1",
  },
  {
    key: "LLM_API_KEY",
    label: "LLM API key",
    description: "API key utama untuk model chat dan embedding.",
    group: "LLM & Embedding",
    type: "password",
    secret: true,
  },
  {
    key: "LLM_MODEL",
    label: "LLM model",
    description: "Model chat utama untuk menjawab pertanyaan.",
    group: "LLM & Embedding",
    type: "select",
    options: [
      "google/gemma-4-26b-a4b-it",
      "openai/gpt-4o-mini",
      "openai/gpt-4.1-mini",
      "anthropic/claude-3.5-sonnet",
      "google/gemini-2.5-flash",
    ],
  },
  {
    key: "EMBEDDING_MODEL",
    label: "Embedding model",
    description: "Model untuk membuat vector dokumen dan pertanyaan.",
    group: "LLM & Embedding",
    type: "select",
    options: [
      "openai/text-embedding-3-small",
      "openai/text-embedding-3-large",
      "text-embedding-3-small",
      "text-embedding-3-large",
    ],
  },
  {
    key: "EMBEDDING_DIMENSIONS",
    label: "Embedding dimensions",
    description: "Jumlah dimensi vector. Mengubah ini perlu migrasi/reindex dokumen.",
    group: "LLM & Embedding",
    type: "select",
    options: ["256", "512", "1024", "1536", "3072"],
    defaultValue: "1536",
  },
  {
    key: "OCR_ENABLED",
    label: "OCR vision aktif",
    description: "Fallback OCR otomatis untuk PDF image-based.",
    group: "OCR",
    type: "boolean",
  },
  {
    key: "OCR_BASE_URL",
    label: "OCR base URL",
    description: "Endpoint OpenAI-compatible untuk model vision.",
    group: "OCR",
    type: "text",
  },
  {
    key: "OCR_API_KEY",
    label: "OCR API key",
    description: "API key provider OCR. Bisa sama dengan LLM API key.",
    group: "OCR",
    type: "password",
    secret: true,
  },
  {
    key: "OCR_MODEL",
    label: "OCR model",
    description: "Model vision untuk membaca gambar halaman PDF.",
    group: "OCR",
    type: "select",
    options: [
      "google/gemini-2.5-flash",
      "google/gemini-3.5-flash",
      "google/gemini-3-flash-preview",
      "openai/gpt-4o-mini",
    ],
  },
  {
    key: "OCR_MAX_PAGES",
    label: "Max OCR pages",
    description: "Jumlah halaman PDF maksimal yang dirender untuk OCR.",
    group: "OCR",
    type: "number",
  },
  {
    key: "OCR_RENDER_SCALE",
    label: "OCR render scale",
    description: "Resolusi render halaman PDF sebelum dikirim ke OCR.",
    group: "OCR",
    type: "number",
  },
  {
    key: "RAG_TOP_K",
    label: "RAG top K",
    description: "Jumlah chunk dokumen yang diambil dari vector search.",
    group: "RAG & Memory",
    type: "number",
  },
  {
    key: "RAG_MIN_SCORE",
    label: "RAG min score",
    description: "Ambang skor relevansi chunk dokumen.",
    group: "RAG & Memory",
    type: "number",
  },
  {
    key: "MEMORY_RECENT_MESSAGES",
    label: "Recent memory",
    description: "Jumlah chat terakhir yang dibawa sebagai memory ringan.",
    group: "RAG & Memory",
    type: "number",
  },
  {
    key: "MEMORY_MAX_CHARS",
    label: "Memory max chars",
    description: "Batas karakter memory sebelum dikirim ke model.",
    group: "RAG & Memory",
    type: "number",
  },
  {
    key: "RTK_ENABLED",
    label: "RTK aktif",
    description: "Ringkas chunk dokumen panjang sebelum dikirim ke LLM.",
    group: "Token Saver",
    type: "boolean",
  },
  {
    key: "RTK_MAX_CHARS_PER_CHUNK",
    label: "RTK max chars/chunk",
    description: "Batas karakter chunk setelah RTK.",
    group: "Token Saver",
    type: "number",
  },
  {
    key: "RTK_MIN_CHARS_PER_CHUNK",
    label: "RTK min chars/chunk",
    description: "Minimal konteks yang tetap dipertahankan per chunk.",
    group: "Token Saver",
    type: "number",
  },
  {
    key: "RTK_MAX_SEGMENTS_PER_CHUNK",
    label: "RTK max segments",
    description: "Jumlah segmen relevan maksimal per chunk.",
    group: "Token Saver",
    type: "number",
  },
  {
    key: "CAVEMAN_MEMORY_ENABLED",
    label: "Caveman memory aktif",
    description: "Kompres memory chat menjadi bentuk hemat token.",
    group: "Token Saver",
    type: "boolean",
  },
  {
    key: "CAVEMAN_MAX_CHARS_PER_MESSAGE",
    label: "Caveman max chars/message",
    description: "Batas karakter setiap pesan memory setelah kompresi.",
    group: "Token Saver",
    type: "number",
  },
  {
    key: "MAX_UPLOAD_MB",
    label: "Max upload MB",
    description: "Batas ukuran file upload.",
    group: "Upload",
    type: "number",
  },
  {
    key: "BETTER_AUTH_SECRET",
    label: "Better Auth secret",
    description: "Secret minimal 32 karakter untuk signing dan enkripsi session.",
    group: "Authentication",
    type: "password",
    secret: true,
  },
  {
    key: "BETTER_AUTH_URL",
    label: "Better Auth URL",
    description: "Base URL backend yang menangani endpoint /api/auth.",
    group: "Authentication",
    type: "text",
    defaultValue: "http://localhost:3001",
  },
  {
    key: "APP_ORIGIN",
    label: "App origin",
    description: "Origin frontend yang dipercaya untuk OAuth redirect dan cookie.",
    group: "Authentication",
    type: "text",
    defaultValue: "http://localhost:5174",
  },
  {
    key: "GOOGLE_CLIENT_ID",
    label: "Google client ID",
    description: "OAuth client ID dari Google Cloud Console.",
    group: "Authentication",
    type: "password",
    secret: true,
  },
  {
    key: "GOOGLE_CLIENT_SECRET",
    label: "Google client secret",
    description: "OAuth client secret dari Google Cloud Console.",
    group: "Authentication",
    type: "password",
    secret: true,
  },
];

const envPath = path.resolve(process.cwd(), ".env");
const definitionsByKey = new Map(
  settingDefinitions.map((definition) => [definition.key, definition]),
);

@Injectable()
export class SettingsService {
  async getEnvSettings() {
    const values = await this.readEnv();
    const restartRequiredKeys = [
      "PORT",
      "DATABASE_URL",
      "STORAGE_ROOT",
      "CORS_ORIGIN",
      "EMBEDDING_DIMENSIONS",
      "BETTER_AUTH_SECRET",
      "BETTER_AUTH_URL",
      "APP_ORIGIN",
      "GOOGLE_CLIENT_ID",
      "GOOGLE_CLIENT_SECRET",
    ];

    return {
      hotReloaded: true,
      restartRequiredKeys,
      groups: groupDefinitions(values, restartRequiredKeys),
    };
  }

  async updateEnvSettings(input: Record<string, string | number | boolean>) {
    const values = await this.readEnv();

    for (const [key, rawValue] of Object.entries(input)) {
      const definition = definitionsByKey.get(key);
      if (!definition) {
        continue;
      }

      const nextValue = String(rawValue).trim();
      if (definition.secret && nextValue.length === 0) {
        continue;
      }

      values.set(key, nextValue);
    }

    await writeFile(envPath, serializeEnv(values), "utf8");
    reloadEnv(Object.fromEntries(values));
    return this.getEnvSettings();
  }

  private async readEnv() {
    const text = await readFile(envPath, "utf8");
    const values = new Map<string, string>();

    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) {
        continue;
      }

      const separatorIndex = trimmed.indexOf("=");
      if (separatorIndex === -1) {
        continue;
      }

      values.set(
        trimmed.slice(0, separatorIndex),
        trimmed.slice(separatorIndex + 1),
      );
    }

    return values;
  }
}

function groupDefinitions(values: Map<string, string>, restartRequiredKeys: string[]) {
  const groups = new Map<string, Array<Record<string, unknown>>>();

  for (const definition of settingDefinitions) {
    const rawValue = values.get(definition.key) ?? definition.defaultValue ?? "";
    const item = {
      ...definition,
      value: definition.secret ? "" : rawValue,
      hasValue: rawValue.length > 0,
      hotReloaded: !restartRequiredKeys.includes(definition.key),
    };

    groups.set(definition.group, [
      ...(groups.get(definition.group) ?? []),
      item,
    ]);
  }

  return Array.from(groups.entries()).map(([name, items]) => ({
    name,
    items,
  }));
}

function serializeEnv(values: Map<string, string>) {
  const orderedKeys = settingDefinitions.map((definition) => definition.key);
  const lines = orderedKeys.map((key) => `${key}=${values.get(key) ?? ""}`);
  const knownKeys = new Set(orderedKeys);

  for (const [key, value] of values.entries()) {
    if (!knownKeys.has(key)) {
      lines.push(`${key}=${value}`);
    }
  }

  return `${lines.join("\n")}\n`;
}
