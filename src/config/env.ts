import { z } from "zod";

const optionalNonEmptyString = () =>
  z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().optional(),
  );

const optionalUrl = () =>
  z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().url().optional(),
  );

const envBoolean = (defaultValue: boolean) =>
  z.preprocess((value) => {
    if (typeof value !== "string") {
      return value;
    }

    const normalized = value.trim().toLowerCase();
    if (["true", "1", "yes", "on"].includes(normalized)) {
      return true;
    }
    if (["false", "0", "no", "off"].includes(normalized)) {
      return false;
    }

    return value;
  }, z.boolean().default(defaultValue));

export const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGIN: z.string().default("*"),
  STORAGE_ROOT: z.string().default("./storage"),
  LLM_BASE_URL: z.string().url(),
  LLM_API_KEY: z.string().min(1),
  LLM_MODEL: z.string().min(1),
  EMBEDDING_MODEL: z.string().min(1),
  EMBEDDING_DIMENSIONS: z.coerce.number().int().positive().default(1536),
  OCR_ENABLED: envBoolean(false),
  OCR_BASE_URL: optionalUrl(),
  OCR_API_KEY: optionalNonEmptyString(),
  OCR_MODEL: optionalNonEmptyString(),
  OCR_MAX_PAGES: z.coerce.number().int().positive().default(3),
  OCR_RENDER_SCALE: z.coerce.number().positive().default(1.6),
  RAG_TOP_K: z.coerce.number().int().positive().default(6),
  RAG_MIN_SCORE: z.coerce.number().min(0).max(1).default(0.2),
  MEMORY_RECENT_MESSAGES: z.coerce.number().int().min(0).default(8),
  MEMORY_MAX_CHARS: z.coerce.number().int().positive().default(4000),
  RTK_ENABLED: envBoolean(false),
  RTK_MAX_CHARS_PER_CHUNK: z.coerce.number().int().positive().default(900),
  RTK_MIN_CHARS_PER_CHUNK: z.coerce.number().int().positive().default(260),
  RTK_MAX_SEGMENTS_PER_CHUNK: z.coerce.number().int().positive().default(5),
  CAVEMAN_MEMORY_ENABLED: envBoolean(false),
  CAVEMAN_MAX_CHARS_PER_MESSAGE: z.coerce.number().int().positive().default(280),
  MAX_UPLOAD_MB: z.coerce.number().int().positive().default(20),
  BETTER_AUTH_SECRET: optionalNonEmptyString(),
  BETTER_AUTH_URL: z.string().url().default("http://localhost:3001"),
  APP_ORIGIN: z.string().url().default("http://localhost:5174"),
  GOOGLE_CLIENT_ID: optionalNonEmptyString(),
  GOOGLE_CLIENT_SECRET: optionalNonEmptyString(),
}).superRefine((value, context) => {
  if (!value.OCR_ENABLED) return;

  if (!value.OCR_BASE_URL) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "OCR_BASE_URL is required when OCR_ENABLED=true",
      path: ["OCR_BASE_URL"],
    });
  }

  if (!value.OCR_API_KEY) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "OCR_API_KEY is required when OCR_ENABLED=true",
      path: ["OCR_API_KEY"],
    });
  }

  if (!value.OCR_MODEL) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "OCR_MODEL is required when OCR_ENABLED=true",
      path: ["OCR_MODEL"],
    });
  }
});

export type AppEnv = z.infer<typeof envSchema>;

export const env = envSchema.parse(process.env);

export function reloadEnv(nextValues: Record<string, string>) {
  for (const [key, value] of Object.entries(nextValues)) {
    process.env[key] = value;
  }

  const nextEnv = envSchema.parse(process.env);
  Object.assign(env, nextEnv);

  return env;
}
