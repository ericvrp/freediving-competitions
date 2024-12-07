import { Selectable } from "@/components/select-generic";
import { z } from "zod";

//
export const AIProviderSchema = z.enum([
  // "OpenAI",
  "OpenRouter",
]);
export type AIProvider = z.infer<typeof AIProviderSchema>;

//
export const AIProviderSelectables: Selectable[] = Object.keys(
  AIProviderSchema.enum
).map((provider) => ({
  id: provider,
  name: provider,
}));

//
export const AICoachSettingsSchema = z
  .object({
    provider: AIProviderSchema,
    baseUrl: z.string(),
    model: z.string(),
    apiKey: z.string(),
  })
  .strict();
export type AICoachSettings = z.infer<typeof AICoachSettingsSchema>;
