import { z } from "zod";

export const tokenUsageTrendQuerySchema = z.object({
  granularity: z.enum(["daily", "monthly"]).default("daily"),
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
  day: z.coerce.number().int().min(1).max(31).optional(),
  sessionId: z.string().uuid().optional(),
  providerType: z.enum(["chat", "embedding"]).optional(),
  operation: z.string().min(1).max(64).optional(),
  model: z.string().min(1).max(160).optional(),
});

export type TokenUsageTrendQuery = z.infer<typeof tokenUsageTrendQuerySchema>;
