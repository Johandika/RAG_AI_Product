import { z } from "zod";

export const createSessionSchema = z.object({
  name: z.string().min(2).max(160),
  description: z.string().max(1000).optional(),
});

export type CreateSessionInput = z.infer<typeof createSessionSchema>;

export const updateSessionSchema = z.object({
  name: z.string().min(2).max(160).optional(),
  description: z.string().max(1000).nullable().optional(),
}).refine(
  (value) => value.name !== undefined || value.description !== undefined,
  {
    message: "At least one field must be provided",
  },
);

export type UpdateSessionInput = z.infer<typeof updateSessionSchema>;

export const chatSchema = z.object({
  question: z.string().min(2).max(4000),
  documentIds: z.array(z.string().uuid()).max(20).optional(),
});

export type ChatInput = z.infer<typeof chatSchema>;

export const listChatMessagesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  before: z.string().uuid().optional(),
});

export type ListChatMessagesQuery = z.infer<typeof listChatMessagesQuerySchema>;
