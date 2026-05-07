import { z } from "zod";

export const createSessionSchema = z.object({
  name: z.string().min(2).max(160),
  description: z.string().max(1000).optional(),
});

export type CreateSessionInput = z.infer<typeof createSessionSchema>;

export const chatSchema = z.object({
  question: z.string().min(2).max(4000),
});

export type ChatInput = z.infer<typeof chatSchema>;
