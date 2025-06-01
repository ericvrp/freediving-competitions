import { z } from "zod";
import { VisualEffectTypeSchema } from "@/types/VisualEffectType";

//
export const PartyTimeSettingsSchema = z
  .object({
    isEnabled: z.boolean(),
    visualEffect: VisualEffectTypeSchema,
    visualEffectDurationInSeconds: z.number(), // 0 means infinite
  })
  .strict();
export type PartyTimeSettings = z.infer<typeof PartyTimeSettingsSchema>;
