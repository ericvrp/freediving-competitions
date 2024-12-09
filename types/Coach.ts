import { Selectable } from "@/components/select-generic";
import { z } from "zod";

//
export const AIProviderSchema = z.enum([
  "OpenRouter",
  "OpenAI",
  //  "Anthropic" // this seems to require the anthropic sdk which we don't use currently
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
export const AIProviderSettings = z.object({
  baseUrl: z.string(),
  model: z.string(),
  apiKey: z.string(),
});

//
export const AICoachSettingsSchema = z
  .object({
    myName: z.string(),
    coachName: z.string(),
    backstory: z.string(), // i.e. explaination about my comments, etc...
    provider: AIProviderSchema,
    providerSettings: z.record(AIProviderSchema, AIProviderSettings),
  })
  .strict();
export type AICoachSettings = z.infer<typeof AICoachSettingsSchema>;
