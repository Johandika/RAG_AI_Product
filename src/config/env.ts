import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGIN: z.string().default("*"),
  STORAGE_ROOT: z.string().default("./storage"),
  LLM_BASE_URL: z.string().url(),
  LLM_API_KEY: z.string().min(1),
  LLM_MODEL: z.string().min(1),
  EMBEDDING_MODEL: z.string().min(1),
  RAG_TOP_K: z.coerce.number().int().positive().default(6),
  RAG_MIN_SCORE: z.coerce.number().min(0).max(1).default(0.2),
  MAX_UPLOAD_MB: z.coerce.number().int().positive().default(20),
});

export type AppEnv = z.infer<typeof envSchema>;

export const env = envSchema.parse(process.env);
