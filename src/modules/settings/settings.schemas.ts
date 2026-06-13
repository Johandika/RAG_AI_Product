import { z } from "zod";

export const updateEnvSettingsSchema = z.object({
  values: z.record(z.union([z.string(), z.number(), z.boolean()])),
});

export type UpdateEnvSettingsInput = z.infer<typeof updateEnvSettingsSchema>;
