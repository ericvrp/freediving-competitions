import { z } from "zod";

export const OfficialTopSchema = z
  .object({
    timestamp: z.string().datetime(),
    name: z.string(),
    timeOffsetMinutesSinceCreation: z.number(),
    zone: z.string(),
    followingBreakText: z.string(),
    announceStart: z.boolean().optional(),
  })
  .strict();

export type OfficialTop = z.infer<typeof OfficialTopSchema>;
