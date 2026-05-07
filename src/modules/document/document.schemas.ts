import { z } from "zod";

export const deleteDocumentsSchema = z.object({
  documentIds: z.array(z.string().uuid()).min(1),
});

export type DeleteDocumentsInput = z.infer<typeof deleteDocumentsSchema>;
